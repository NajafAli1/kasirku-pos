import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Supabase environment variables VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be defined.')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export async function getAuthenticatedUserId(): Promise<string | null> {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession()

  if (sessionError) {
    console.warn('getAuthenticatedUserId getSession error', sessionError.message)
    return null
  }

  if (sessionData.session?.user?.id) {
    return sessionData.session.user.id
  }

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError) {
    console.warn('getAuthenticatedUserId getUser error', userError.message)
    return null
  }

  return userData.user?.id ?? null
}
