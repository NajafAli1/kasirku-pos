import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../services/supabaseClient'
import { ensureProfileForSession } from '../services/profileService'
import type { Session, User } from '@supabase/supabase-js'

interface AuthContextValue {
  session: Session | null
  user: User | null
  isLoading: boolean
  signIn: (email: string, password: string) => Promise<string | null>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let mounted = true

    async function initializeSession() {
      try {
        const { data, error } = await supabase.auth.getSession()

        if (error) {
          console.warn('AuthContext getSession error', error.message)
        }

        if (!mounted) return
        setSession(data.session ?? null)
        setUser(data.session?.user ?? null)
        if (mounted && data.session) {
          await ensureProfileForSession(data.session)
        }
      } catch (error) {
        if (!mounted) return
        console.warn('AuthContext unexpected getSession error', error)
        setSession(null)
        setUser(null)
      } finally {
        if (mounted) {
          setIsLoading(false)
        }
      }
    }

    initializeSession()

    const { data: authListener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!mounted) return
      setSession(session)
      setUser(session?.user ?? null)
      if (session) {
        await ensureProfileForSession(session)
      }
      setIsLoading(false)
    })

    return () => {
      mounted = false
      authListener.subscription.unsubscribe()
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) return error.message
      return null
    } catch (error) {
      console.warn('AuthContext signIn error', error)
      return 'Gagal masuk. Periksa koneksi dan coba lagi.'
    }
  }

  const signOut = async () => {
    try {
      await supabase.auth.signOut()
    } catch (error) {
      console.warn('AuthContext signOut error', error)
    } finally {
      setSession(null)
      setUser(null)
    }
  }

  const value = useMemo(
    () => ({ session, user, isLoading, signIn, signOut }),
    [session, user, isLoading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
