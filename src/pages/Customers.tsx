import { useEffect, useMemo, useState } from 'react'
import { FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi'
import { toast } from 'sonner'
import { deleteCustomer, fetchCustomersPaged, upsertCustomer } from '../services/customerService'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import EmptyState from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { DEMO_DELETE_BLOCKED_MESSAGE, isDemoAccountEmail } from '../utils/demoMode'
import { useAuth } from '../context/AuthContext'
import type { Customer } from '../types/customer'

const defaultCustomer: Customer = {
  id: '',
  name: '',
  phone: null,
  email: null,
  address: null,
  member_since: null,
  status: 'active',
}

function formatMemberSince(value?: string | null) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(value))
}

export default function CustomersPage() {
  const { user } = useAuth()
  const [customers, setCustomers] = useState<Customer[]>([])
  const [selectedCustomer, setSelectedCustomer] = useState<Customer>(defaultCustomer)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize] = useState(8)
  const [totalCount, setTotalCount] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setIsLoading(true)
      try {
        const result = await fetchCustomersPaged({ search: searchTerm, limit: pageSize, offset: (page - 1) * pageSize })
        setCustomers(result.data)
        setTotalCount(result.count)
      } catch {
        toast.error('Gagal memuat pelanggan.')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [page, pageSize, searchTerm])

  const refresh = async () => {
    try {
      const result = await fetchCustomersPaged({ search: searchTerm, limit: pageSize, offset: (page - 1) * pageSize })
      setCustomers(result.data)
      setTotalCount(result.count)
    } catch {
      toast.error('Gagal memuat pelanggan.')
    }
  }

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / pageSize)), [pageSize, totalCount])

  const handleSave = async () => {
    if (!selectedCustomer.name.trim()) {
      toast.error('Nama pelanggan tidak boleh kosong.')
      return
    }

    setIsSaving(true)

    const result = await upsertCustomer({
      id: selectedCustomer.id,
      name: selectedCustomer.name.trim(),
      phone: selectedCustomer.phone,
      email: selectedCustomer.email,
      address: selectedCustomer.address,
      member_since: selectedCustomer.member_since,
      status: selectedCustomer.status,
    })

    if (result.error || !result.data) {
      toast.error(result.error ?? 'Gagal menyimpan pelanggan.')
      setIsSaving(false)
      return
    }

    toast.success('Pelanggan berhasil disimpan.')
    setSelectedCustomer(defaultCustomer)
    await refresh()
    setIsSaving(false)
  }

  const handleDelete = (id: string) => {
    if (isDemoAccountEmail(user?.email)) {
      toast.error(DEMO_DELETE_BLOCKED_MESSAGE)
      return
    }
    setPendingDeleteId(id)
    setConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (!pendingDeleteId) return

    const success = await deleteCustomer(pendingDeleteId)
    if (!success) {
      toast.error('Gagal menghapus pelanggan.')
      setConfirmOpen(false)
      setPendingDeleteId(null)
      return
    }

    toast.success('Pelanggan berhasil dihapus.')
    await refresh()
    if (selectedCustomer.id === pendingDeleteId) setSelectedCustomer(defaultCustomer)
    setConfirmOpen(false)
    setPendingDeleteId(null)
  }

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Pelanggan</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Kelola data pelanggan untuk transaksi dan histori.</p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedCustomer(defaultCustomer)}
            className="inline-flex items-center gap-2 rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <FiPlus className="h-4 w-4" />
            Pelanggan Baru
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Daftar Pelanggan</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Lihat semua pelanggan yang terdaftar.</p>
            </div>
            <label className="relative w-full lg:max-w-xs">
              <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setPage(1) }} placeholder="Cari pelanggan..." className="w-full rounded-3xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            </label>
          </div>

          {isLoading ? (
            <LoadingSkeleton rows={5} />
          ) : customers.length ? (
            <div className="overflow-hidden rounded-[2rem] border border-slate-200 dark:border-slate-800">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  <tr>
                    <th className="px-6 py-4 font-medium">Nama</th>
                    <th className="px-6 py-4 font-medium">Kontak</th>
                    <th className="px-6 py-4 font-medium">Member Sejak</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
                  {customers.map((c) => (
                    <tr key={c.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900">
                      <td className="px-6 py-4 text-slate-900 dark:text-slate-100">{c.name}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                        <p>{c.phone ?? '-'}</p>
                        <p className="text-xs">{c.email ?? '-'}</p>
                      </td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{formatMemberSince(c.member_since)}</td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${c.status === 'active' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                          {c.status === 'active' ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedCustomer(c)}
                            className="rounded-3xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id)}
                            className="rounded-3xl bg-red-100 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-200 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"
                          >
                            <FiTrash2 className="inline-block h-4 w-4" /> Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="Belum ada pelanggan" description="Tambahkan pelanggan untuk mulai mencatat transaksi member." />
          )}

          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">Halaman {page} dari {totalPages}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-3xl border border-slate-300 px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700">Sebelumnya</button>
              <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} className="rounded-3xl border border-slate-300 px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700">Berikutnya</button>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Form Pelanggan</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Tambahkan atau edit data pelanggan.</p>
          </div>

          <div className="space-y-4">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Nama</span>
              <input
                type="text"
                value={selectedCustomer.name}
                onChange={(e) => setSelectedCustomer({ ...selectedCustomer, name: e.target.value })}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Telepon</span>
              <input
                type="tel"
                value={selectedCustomer.phone ?? ''}
                onChange={(e) => setSelectedCustomer({ ...selectedCustomer, phone: e.target.value || null })}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Email</span>
              <input
                type="email"
                value={selectedCustomer.email ?? ''}
                onChange={(e) => setSelectedCustomer({ ...selectedCustomer, email: e.target.value || null })}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Alamat</span>
              <textarea
                value={selectedCustomer.address ?? ''}
                onChange={(e) => setSelectedCustomer({ ...selectedCustomer, address: e.target.value || null })}
                rows={3}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              />
            </label>

            <label className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950">
              <span className="font-medium text-slate-700 dark:text-slate-200">Member Aktif</span>
              <input
                type="checkbox"
                checked={selectedCustomer.status === 'active'}
                onChange={(e) => setSelectedCustomer({ ...selectedCustomer, status: e.target.checked ? 'active' : 'inactive' })}
                className="h-5 w-5 rounded accent-brand-500"
              />
            </label>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setSelectedCustomer(defaultCustomer)}
              className="inline-flex items-center justify-center rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="inline-flex items-center justify-center rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? 'Menyimpan...' : 'Simpan Pelanggan'}
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog open={confirmOpen} title="Hapus pelanggan?" description="Tindakan ini akan menghapus pelanggan yang dipilih dari basis data." onCancel={() => setConfirmOpen(false)} onConfirm={confirmDelete} />
    </div>
  )
}
