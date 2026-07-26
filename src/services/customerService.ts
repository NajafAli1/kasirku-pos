import { getAuthenticatedUserId, supabase } from './supabaseClient'
import type { Customer } from '../types/customer'

const CUSTOMER_COLUMNS = 'id, name, phone, email, address, member_since, status, created_at, updated_at'

function mapCustomer(c: Record<string, unknown>): Customer {
  return {
    id: String(c.id),
    name: (c.name as string) ?? 'Pelanggan tidak dikenal',
    phone: (c.phone as string | null) ?? null,
    email: (c.email as string | null) ?? null,
    address: (c.address as string | null) ?? null,
    member_since: (c.member_since as string | null) ?? null,
    status: (c.status as Customer['status']) ?? 'active',
    created_at: (c.created_at as string | null) ?? null,
    updated_at: (c.updated_at as string | null) ?? null,
  }
}

// Array-returning: used by Cashier.tsx for the checkout customer dropdown. Keep this
// contract stable - callers rely on an array, not { data, count }.
export async function fetchCustomers(): Promise<Customer[]> {
  const { data, error } = await supabase.from('customers').select(CUSTOMER_COLUMNS).order('name', { ascending: true })

  if (error) {
    console.warn('fetchCustomers error', error.message)
    return []
  }

  return Array.isArray(data) ? data.map(mapCustomer) : []
}

// Paged variant for the Pelanggan management page (search + pagination + total count).
export async function fetchCustomersPaged(options?: { search?: string; limit?: number; offset?: number }): Promise<{ data: Customer[]; count: number }> {
  let query = supabase.from('customers').select(CUSTOMER_COLUMNS, { count: 'exact' }).order('name', { ascending: true })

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
    console.warn('fetchCustomersPaged error', error.message)
    return { data: [], count: 0 }
  }

  return { data: Array.isArray(data) ? data.map(mapCustomer) : [], count: count ?? 0 }
}

export async function upsertCustomer(payload: {
  id?: string
  name: string
  phone?: string | null
  email?: string | null
  address?: string | null
  member_since?: string | null
  status?: Customer['status']
}): Promise<{ data: Customer | null; error: string | null }> {
  const userId = await getAuthenticatedUserId()
  const body = {
    name: payload.name,
    phone: payload.phone || null,
    email: payload.email || null,
    address: payload.address || null,
    member_since: payload.member_since || null,
    status: payload.status ?? 'active',
  }

  if (payload.id) {
    const { data, error } = await supabase
      .from('customers')
      .update({ ...body, updated_at: new Date().toISOString() })
      .eq('id', payload.id)
      .select(CUSTOMER_COLUMNS)
      .single()

    if (error) {
      const message = error.message || 'Gagal memperbarui pelanggan.'
      console.warn('upsertCustomer update error', message)
      return { data: null, error: message }
    }

    return { data: data ? mapCustomer(data) : null, error: null }
  }

  const insertPayload = {
    ...body,
    ...(userId ? { created_by: userId } : {}),
  }

  const { data, error } = await supabase.from('customers').insert(insertPayload).select(CUSTOMER_COLUMNS).single()

  if (error) {
    const message = error.message || 'Gagal menambahkan pelanggan.'
    console.warn('upsertCustomer insert error', message, error.details, error.hint, error.code)
    return { data: null, error: message }
  }

  return { data: data ? mapCustomer(data) : null, error: null }
}

export async function deleteCustomer(id: string): Promise<boolean> {
  const { error } = await supabase.from('customers').delete().eq('id', id)
  if (error) {
    console.warn('deleteCustomer error', error.message)
    return false
  }
  return true
}
