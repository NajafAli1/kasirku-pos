import { useState } from 'react'

export default function Profile() {
  const [displayName, setDisplayName] = useState('Admin Kasir')
  const [email] = useState('admin@kasirku.com')

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-800 dark:shadow-slate-950/40">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Profil Pengguna</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Perbarui informasi akun Anda dengan aman.</p>
      </header>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-800 dark:shadow-slate-950/40">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Informasi Akun</h2>
          <div className="mt-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Nama</label>
              <input
                type="text"
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
              <input
                type="email"
                value={email}
                disabled
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-500 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400"
              />
            </div>
            <button type="button" className="rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600">
              Simpan Perubahan
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-800 dark:shadow-slate-950/40">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Ubah Password</h2>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Fitur penggantian kata sandi akan dikembangkan pada tahap berikutnya.</p>
        </div>
      </section>
    </div>
  )
}
