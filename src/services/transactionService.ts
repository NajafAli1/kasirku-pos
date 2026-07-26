import { supabase } from './supabaseClient'
import type { SalePayload, Sale, SaleHistoryRow, SaleStatus, PaymentMethod } from '../types/sale'

export async function createSale(payload: SalePayload): Promise<Sale | null> {
  // Insert sale record
  const { data: saleData, error: saleError } = await supabase
    .from('sales')
    .insert({
      customer_id: payload.customer_id ?? null,
      total_amount: payload.total_amount,
      total_items: payload.total_items,
      discount_amount: payload.discount_amount ?? 0,
      tax_amount: payload.tax_amount ?? 0,
      note: payload.note ?? null,
      payment_method: payload.payment_method,
      status: 'completed',
    })
    .select('id, customer_id, total_amount, total_items, discount_amount, tax_amount, note, payment_method, created_at')
    .single()

  if (saleError || !saleData) {
    console.warn('createSale error inserting sale', saleError?.message)
    return null
  }

  const saleId = saleData.id

  // Insert sale items
  const itemsPayload = payload.items.map((item) => ({
    sale_id: saleId,
    product_id: item.product_id,
    quantity: item.quantity,
    price: item.price,
    discount: item.discount ?? 0,
  }))

  const { error: itemsError } = await supabase.from('sale_items').insert(itemsPayload)
  if (itemsError) {
    console.warn('createSale error inserting sale_items', itemsError.message)
    // Not rolling back for now
    return null
  }

  // Reduce product stock
  for (const item of payload.items) {
    try {
      const { data: productData, error: fetchError } = await supabase
        .from('products')
        .select('stock')
        .eq('id', item.product_id)
        .single()

      if (fetchError || !productData) {
        console.warn('createSale error fetching product stock', fetchError?.message)
        continue
      }

      const currentStock = Number(productData.stock ?? 0)
      const newStock = Math.max(0, currentStock - item.quantity)

      const { error: updateError } = await supabase
        .from('products')
        .update({ stock: newStock })
        .eq('id', item.product_id)

      if (updateError) {
        console.warn('createSale error updating product stock', updateError.message)
      }
    } catch (err) {
      console.warn('createSale stock update unexpected error', err)
    }
  }

  return saleData as Sale
}

interface FetchSalesHistoryOptions {
  search?: string
  dateFrom?: string
  dateTo?: string
  paymentMethod?: PaymentMethod | ''
  status?: SaleStatus | ''
  limit?: number
  offset?: number
}

type SaleHistoryRelationRow = {
  id: string
  created_at: string | null
  total_amount: number | null
  total_items: number | null
  discount_amount: number | null
  tax_amount: number | null
  payment_method: string | null
  status: string | null
  created_by: string | null
  customers: { name?: string } | { name?: string }[] | null
  sale_items: { quantity: number | null; price: number | null; products: { name?: string } | { name?: string }[] | null }[] | null
}

// Riwayat page: sales list with customer + line-item detail. "Kasir" name is resolved via a
// best-effort profiles lookup - RLS only exposes the signed-in user's own profile row, so sales
// created by other accounts fall back to a generic label instead of failing the whole query.
export async function fetchSalesHistory(options?: FetchSalesHistoryOptions): Promise<{ data: SaleHistoryRow[]; count: number }> {
  let query = supabase
    .from('sales')
    .select(
      'id, created_at, total_amount, total_items, discount_amount, tax_amount, payment_method, status, created_by, customers(name), sale_items(quantity, price, products(name))',
      { count: 'exact' },
    )
    .order('created_at', { ascending: false })

  if (options?.dateFrom) {
    query = query.gte('created_at', new Date(options.dateFrom).toISOString())
  }

  if (options?.dateTo) {
    const end = new Date(options.dateTo)
    end.setHours(23, 59, 59, 999)
    query = query.lte('created_at', end.toISOString())
  }

  if (options?.paymentMethod) {
    query = query.eq('payment_method', options.paymentMethod)
  }

  if (options?.status) {
    query = query.eq('status', options.status)
  }

  if (options?.search) {
    const term = options.search.trim()
    if (term) {
      const { data: matchingCustomers } = await supabase.from('customers').select('id').ilike('name', `%${term}%`)
      const customerIds = Array.isArray(matchingCustomers) ? matchingCustomers.map((c) => c.id) : []
      const orClauses = [`note.ilike.%${term}%`]
      if (customerIds.length) {
        orClauses.push(`customer_id.in.(${customerIds.join(',')})`)
      }
      query = query.or(orClauses.join(','))
    }
  }

  if (options?.limit) {
    query = query.limit(options.limit)
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit ?? 20) - 1)
  }

  const { data, error, count } = await query

  if (error || !Array.isArray(data)) {
    console.warn('fetchSalesHistory error', error?.message)
    return { data: [], count: 0 }
  }

  const rows = data as unknown as SaleHistoryRelationRow[]
  const creatorIds = [...new Set(rows.map((row) => row.created_by).filter((id): id is string => Boolean(id)))]

  const profileMap = new Map<string, string>()
  if (creatorIds.length) {
    const { data: profiles } = await supabase.from('profiles').select('id, full_name').in('id', creatorIds)
    if (Array.isArray(profiles)) {
      profiles.forEach((p) => {
        if (p.full_name) profileMap.set(String(p.id), p.full_name)
      })
    }
  }

  const mapped: SaleHistoryRow[] = rows.map((row) => {
    const customerRelation = Array.isArray(row.customers) ? row.customers[0] : row.customers
    const items = Array.isArray(row.sale_items) ? row.sale_items : []
    const subtotal = items.reduce((sum, item) => sum + Number(item.price ?? 0) * Number(item.quantity ?? 0), 0)

    return {
      id: row.id,
      created_at: row.created_at,
      customer_name: customerRelation?.name ?? null,
      cashier_name: row.created_by ? profileMap.get(row.created_by) ?? 'Kasir' : null,
      subtotal,
      discount_amount: Number(row.discount_amount ?? 0),
      tax_amount: Number(row.tax_amount ?? 0),
      total_amount: Number(row.total_amount ?? 0),
      total_items: Number(row.total_items ?? 0),
      payment_method: (row.payment_method as PaymentMethod | null) ?? null,
      status: (row.status as SaleStatus) ?? 'completed',
      items: items.map((item) => {
        const productRelation = Array.isArray(item.products) ? item.products[0] : item.products
        return {
          product_name: productRelation?.name ?? 'Produk tidak dikenal',
          quantity: Number(item.quantity ?? 0),
          price: Number(item.price ?? 0),
        }
      }),
    }
  })

  return { data: mapped, count: count ?? 0 }
}
