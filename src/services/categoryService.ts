import { getAuthenticatedUserId, supabase } from './supabaseClient'
import type { Category } from '../types/category'

export async function fetchCategories(options?: { search?: string; limit?: number; offset?: number }) {
  let query = supabase
    .from('categories')
    .select('id, name, description, image_url, icon, created_at, updated_at', { count: 'exact' })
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
    console.warn('fetchCategories error', error.message)
    return { data: [] as Category[], count: 0 }
  }

  return {
    data: Array.isArray(data)
      ? data.map((category) => ({
          id: String(category.id),
          name: category.name ?? 'Kategori tidak dikenal',
          description: category.description ?? null,
          image_url: category.image_url ?? null,
          icon: category.icon ?? null,
          created_at: category.created_at ?? null,
          updated_at: category.updated_at ?? null,
        }))
      : [],
    count: count ?? 0,
  }
}

export async function upsertCategory(category: { id?: string; name: string; description?: string | null; image_url?: string | null; icon?: string | null }): Promise<{ data: Category | null; error: string | null }> {
  const userId = await getAuthenticatedUserId()

  if (category.id) {
    const { data, error } = await supabase
      .from('categories')
      .update({ name: category.name, description: category.description ?? null, image_url: category.image_url ?? null, icon: category.icon ?? null, updated_at: new Date().toISOString() })
      .eq('id', category.id)
      .select('id, name, created_at, updated_at')
      .single()

    if (error) {
      const message = error.message || 'Gagal memperbarui kategori.'
      console.warn('upsertCategory update error', message)
      return { data: null, error: message }
    }

    return { data: data as Category | null, error: null }
  }

  const payload = {
    name: category.name,
    description: category.description ?? null,
    image_url: category.image_url ?? null,
    icon: category.icon ?? null,
    ...(userId ? { created_by: userId } : {}),
  }

  const { data, error } = await supabase
    .from('categories')
    .insert(payload)
    .select('id, name, created_at, updated_at')
    .single()

  if (error) {
    const message = error.message || 'Gagal menambahkan kategori.'
    console.warn('upsertCategory insert error', message, error.details, error.hint, error.code)
    return { data: null, error: message }
  }

  return { data: data as Category | null, error: null }
}

export async function uploadCategoryImage(file: File, categoryId: string): Promise<string | null> {
  if (!file) {
    return null
  }

  const fileName = `${categoryId}-${Date.now()}-${file.name}`
  const { data, error } = await supabase.storage.from('category-images').upload(fileName, file, { upsert: true })

  if (error || !data) {
    console.warn('uploadCategoryImage error', error?.message)
    return null
  }

  const urlResponse = await supabase.storage.from('category-images').getPublicUrl(data.path)
  if ('error' in urlResponse && urlResponse.error) {
    return null
  }

  return urlResponse.data?.publicUrl ?? null
}

export async function deleteCategory(id: string): Promise<boolean> {
  const { error } = await supabase.from('categories').delete().eq('id', id)
  if (error) {
    console.warn('deleteCategory error', error.message)
    return false
  }
  return true
}
