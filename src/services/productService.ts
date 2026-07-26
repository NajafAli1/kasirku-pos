import { getAuthenticatedUserId, supabase } from './supabaseClient'
import type { Product, ProductPayload } from '../types/product'

const PRODUCT_COLUMNS = 'id, name, barcode, cost_price, sell_price, stock, category_id, image_url, description, created_at, updated_at, categories(name)'

function mapProductRow(item: Record<string, unknown>): Product {
  const categoryRelation = item.categories as { name?: unknown } | { name?: unknown }[] | null
  const categoryObj = Array.isArray(categoryRelation) ? categoryRelation[0] : categoryRelation
  const categoryName = categoryObj && typeof categoryObj === 'object' && 'name' in categoryObj ? String(categoryObj.name ?? '') : null

  return {
    id: String(item.id),
    name: (item.name as string) ?? 'Produk tanpa nama',
    barcode: (item.barcode as string | null) ?? null,
    cost_price: Number(item.cost_price ?? 0),
    sell_price: Number(item.sell_price ?? 0),
    stock: Number(item.stock ?? 0),
    category_id: (item.category_id as string | null) ?? null,
    category_name: categoryName || null,
    image_url: (item.image_url as string | null) ?? null,
    description: (item.description as string | null) ?? null,
    created_at: (item.created_at as string | null) ?? null,
    updated_at: (item.updated_at as string | null) ?? null,
  }
}

export async function fetchProducts(options?: { search?: string; limit?: number; offset?: number; sort?: 'name' | 'stock' | 'sell_price' }): Promise<Product[]> {
  let query = supabase.from('products').select(PRODUCT_COLUMNS)
  if (options?.search) {
    query = query.ilike('name', `%${options.search}%`)
  }

  if (options?.sort === 'stock') {
    query = query.order('stock', { ascending: true })
  } else if (options?.sort === 'sell_price') {
    query = query.order('sell_price', { ascending: false })
  } else {
    query = query.order('name', { ascending: true })
  }

  if (options?.limit) {
    query = query.limit(options.limit)
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit ?? 50) - 1)
  }

  const { data, error } = await query

  if (error) {
    console.warn('fetchProducts error', error.message)
    return []
  }

  return Array.isArray(data) ? data.map(mapProductRow) : []
}

// Paged variant for the Produk management page (search + pagination + total count).
// Kept separate from fetchProducts() (array-returning) which Cashier.tsx and the
// post-checkout refresh depend on - changing that shape broke Products.tsx once already.
export async function fetchProductsPaged(options?: { search?: string; limit?: number; offset?: number }): Promise<{ data: Product[]; count: number }> {
  let query = supabase.from('products').select(PRODUCT_COLUMNS, { count: 'exact' }).order('name', { ascending: true })

  if (options?.search) {
    query = query.ilike('name', `%${options.search}%`)
  }

  if (options?.limit) {
    query = query.limit(options.limit)
  }

  if (options?.offset) {
    query = query.range(options.offset, options.offset + (options.limit ?? 50) - 1)
  }

  const { data, error, count } = await query

  if (error) {
    console.warn('fetchProductsPaged error', error.message)
    return { data: [], count: 0 }
  }

  return { data: Array.isArray(data) ? data.map(mapProductRow) : [], count: count ?? 0 }
}

// Top-selling products by historical quantity sold, for Cashier's bestseller quick-add row.
export async function fetchBestsellers(limit: number): Promise<Product[]> {
  const { data, error } = await supabase.from('sale_items').select('quantity, product_id').limit(2000)
  if (error || !Array.isArray(data)) {
    return []
  }

  const qtyByProductId = new Map<string, number>()
  data.forEach((item) => {
    if (!item.product_id) return
    const id = String(item.product_id)
    qtyByProductId.set(id, (qtyByProductId.get(id) ?? 0) + Number(item.quantity ?? 0))
  })

  const topIds = [...qtyByProductId.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([id]) => id)
  if (!topIds.length) {
    return []
  }

  const { data: products, error: productsError } = await supabase.from('products').select(PRODUCT_COLUMNS).in('id', topIds)
  if (productsError || !Array.isArray(products)) {
    return []
  }

  const orderById = new Map(topIds.map((id, index) => [id, index]))
  return products.map(mapProductRow).sort((a, b) => (orderById.get(a.id) ?? 0) - (orderById.get(b.id) ?? 0))
}

export async function upsertProduct(payload: ProductPayload): Promise<{ data: Product | null; error: string | null }> {
  const userId = await getAuthenticatedUserId()
  const basePayload = {
    name: payload.name,
    barcode: payload.barcode || null,
    cost_price: payload.cost_price,
    sell_price: payload.sell_price,
    stock: payload.stock,
    category_id: payload.category_id,
    image_url: payload.image_url || null,
    description: payload.description || null,
  }

  if (payload.id) {
    const { data, error } = await supabase
      .from('products')
      .update({ ...basePayload, updated_at: new Date().toISOString() })
      .eq('id', payload.id)
      .select('id, name, barcode, cost_price, sell_price, stock, category_id, image_url, description, created_at, updated_at')
      .single()

    if (error) {
      const message = error.message || 'Gagal memperbarui produk.'
      console.warn('upsertProduct update error', message)
      return { data: null, error: message }
    }

    return { data: data as Product | null, error: null }
  }

  const insertPayload = {
    ...basePayload,
    ...(userId ? { created_by: userId } : {}),
  }

  const { data, error } = await supabase
    .from('products')
    .insert(insertPayload)
    .select('id, name, barcode, cost_price, sell_price, stock, category_id, image_url, description, created_at, updated_at')
    .single()

  if (error) {
    const message = error.message || 'Gagal menambahkan produk.'
    console.warn('upsertProduct insert error', message, error.details, error.hint, error.code)
    return { data: null, error: message }
  }

  return { data: data as Product | null, error: null }
}

export async function deleteProduct(id: string): Promise<boolean> {
  const { error } = await supabase.from('products').delete().eq('id', id)
  if (error) {
    console.warn('deleteProduct error', error.message)
    return false
  }
  return true
}

export async function uploadProductImage(file: File, productId: string): Promise<string | null> {
  if (!file) {
    return null
  }

  const fileName = `${productId}-${Date.now()}-${file.name}`
  const { data, error } = await supabase.storage
    .from('product-images')
    .upload(fileName, file, { upsert: true })

  if (error || !data) {
    console.warn('uploadProductImage error', error?.message)
    return null
  }

  const urlResponse = await supabase.storage
    .from('product-images')
    .getPublicUrl(data.path)

  if ('error' in urlResponse && urlResponse.error) {
    const message = typeof urlResponse.error === 'object' && urlResponse.error !== null && 'message' in urlResponse.error
      ? String((urlResponse.error as { message?: unknown }).message ?? '')
      : 'Unknown storage error'

    console.warn('uploadProductImage getPublicUrl error', message)
    return null
  }

  return urlResponse.data?.publicUrl ?? null
}
