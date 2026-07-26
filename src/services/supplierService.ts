import { getAuthenticatedUserId, supabase } from './supabaseClient'
import type { Supplier } from '../types/supplier'

export async function fetchSuppliers(options?: { search?: string; limit?: number; offset?: number }): Promise<{ data: Supplier[]; count: number }> {
  let query = supabase
    .from('suppliers')
    .select('id, name, phone, email, address, city, is_active, created_at, updated_at', { count: 'exact' })
    .order('name', { ascending: true })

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
    console.warn('fetchSuppliers error', error.message)
    return { data: [], count: 0 }
  }

  return {
    data: Array.isArray(data)
      ? data.map((supplier) => ({
          id: String(supplier.id),
          name: supplier.name ?? 'Supplier tidak dikenal',
          phone: supplier.phone ?? null,
          email: supplier.email ?? null,
          address: supplier.address ?? null,
          city: supplier.city ?? null,
          is_active: supplier.is_active ?? true,
          created_at: supplier.created_at ?? null,
          updated_at: supplier.updated_at ?? null,
        }))
      : [],
    count: count ?? 0,
  }
}

export async function upsertSupplier(supplier: {
  id?: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  city?: string | null
  is_active?: boolean
}): Promise<{ data: Supplier | null; error: string | null }> {
  const userId = await getAuthenticatedUserId()
  const basePayload = {
    name: supplier.name,
    phone: supplier.phone || null,
    email: supplier.email || null,
    address: supplier.address || null,
    city: supplier.city || null,
    is_active: supplier.is_active ?? true,
  }

  if (supplier.id) {
    const { data, error } = await supabase
      .from('suppliers')
      .update({ ...basePayload, updated_at: new Date().toISOString() })
      .eq('id', supplier.id)
      .select('id, name, phone, email, address, city, is_active, created_at, updated_at')
      .single()

    if (error) {
      const message = error.message || 'Gagal memperbarui supplier.'
      console.warn('upsertSupplier update error', message)
      return { data: null, error: message }
    }

    return { data: data as Supplier | null, error: null }
  }

  const payload = {
    ...basePayload,
    ...(userId ? { created_by: userId } : {}),
  }

  const { data, error } = await supabase
    .from('suppliers')
    .insert(payload)
    .select('id, name, phone, email, address, city, is_active, created_at, updated_at')
    .single()

  if (error) {
    const message = error.message || 'Gagal menambahkan supplier.'
    console.warn('upsertSupplier insert error', message, error.details, error.hint, error.code)
    return { data: null, error: message }
  }

  return { data: data as Supplier | null, error: null }
}

export async function deleteSupplier(id: string): Promise<boolean> {
  const { error } = await supabase.from('suppliers').delete().eq('id', id)
  if (error) {
    console.warn('deleteSupplier error', error.message)
    return false
  }
  return true
}
