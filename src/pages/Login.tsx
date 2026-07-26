import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiCopy } from 'react-icons/fi'
import { toast } from 'sonner'
import { supabase } from '../services/supabaseClient'
import { useAuth } from '../context/AuthContext'
import { DEMO_ACCOUNT_EMAIL } from '../utils/demoMode'

const DEMO_ACCOUNT_PASSWORD = 'AdminKasir123!'

export default function Login() {
  const navigate = useNavigate()
  const { session } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (session) {
      navigate('/')
    }
  }, [session, navigate])

  const { signIn } = useAuth()

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setIsSubmitting(true)

    const signInError = await signIn(email, password)

    if (signInError) {
      setError(signInError)
      setIsSubmitting(false)
      return
    }

    navigate('/')
  }

  async function handleCopy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value)
      toast.success(`${label} disalin ke clipboard.`)
    } catch {
      toast.error('Gagal menyalin. Silakan salin manual.')
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="w-full max-w-md rounded-[2rem] bg-white px-8 py-10 shadow-2xl shadow-slate-200/60 dark:bg-slate-900 dark:shadow-slate-950/40">
        <h1 className="text-3xl font-semibold">Masuk ke KasirKu</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Kelola toko Anda dengan mudah dan aman.</p>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              placeholder="email@domain.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center rounded-3xl bg-brand-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/20 transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-300">
          <p className="font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Demo Access</p>

          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="truncate">Email: <code className="font-mono text-slate-800 dark:text-slate-100">{DEMO_ACCOUNT_EMAIL}</code></span>
            <button
              type="button"
              onClick={() => handleCopy(DEMO_ACCOUNT_EMAIL, 'Email')}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-500 dark:hover:text-brand-400"
            >
              <FiCopy className="h-3 w-3" /> Copy
            </button>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <span className="truncate">Password: <code className="font-mono text-slate-800 dark:text-slate-100">{DEMO_ACCOUNT_PASSWORD}</code></span>
            <button
              type="button"
              onClick={() => handleCopy(DEMO_ACCOUNT_PASSWORD, 'Password')}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-300 px-2 py-1 text-[11px] font-medium text-slate-600 transition hover:border-brand-400 hover:text-brand-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-brand-500 dark:hover:text-brand-400"
            >
              <FiCopy className="h-3 w-3" /> Copy
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
