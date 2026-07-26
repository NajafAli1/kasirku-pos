import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50 px-4 py-10 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="max-w-xl rounded-[2rem] bg-white px-10 py-16 text-center shadow-2xl shadow-slate-200/60 dark:bg-slate-900 dark:shadow-slate-950/40">
        <p className="text-sm uppercase tracking-[0.36em] text-brand-600">404 • Halaman tidak ditemukan</p>
        <h1 className="mt-6 text-5xl font-semibold">Oops!</h1>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">Kami tidak dapat menemukan halaman yang Anda cari. Silakan kembali ke dashboard.</p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-3xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    </div>
  )
}
