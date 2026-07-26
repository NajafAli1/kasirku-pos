import { supabase } from './supabaseClient'
import type { Session } from '@supabase/supabase-js'

export interface MyProfile {
  full_name: string | null
  role: string | null
}

export async function getMyProfile(userId: string): Promise<MyProfile | null> {
  const { data, error } = await supabase.from('profiles').select('full_name, role').eq('id', userId).maybeSingle()

  if (error || !data) {
    console.warn('getMyProfile error', error?.message)
    return null
  }

  return { full_name: data.full_name ?? null, role: data.role ?? null }
}

export async function ensureProfileForSession(session: Session | null): Promise<void> {
  if (!session?.user) {
    return
  }

  const userId = session.user.id
  const { data, error } = await supabase.from('profiles').select('id').eq('id', userId).maybeSingle()

  if (error) {
    console.warn('ensureProfileForSession select error', error.message)
    return
  }

  if (data) {
    return
  }

  const profilePayload = {
    id: userId,
    full_name: session.user.user_metadata?.full_name ?? session.user.email ?? 'Admin',
    role: session.user.user_metadata?.role ?? 'user',
    phone: session.user.user_metadata?.phone ?? null,
    avatar_url: session.user.user_metadata?.avatar_url ?? null,
  }

  const { error: insertError } = await supabase.from('profiles').insert(profilePayload)
  if (insertError) {
    console.warn('ensureProfileForSession insert error', insertError.message)
  }
}
