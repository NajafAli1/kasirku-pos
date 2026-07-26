import { useEffect, useMemo, useState } from 'react'
import { FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi'
import { toast } from 'sonner'
import { deleteSupplier, fetchSuppliers, upsertSupplier } from '../services/supplierService'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import EmptyState from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { DEMO_DELETE_BLOCKED_MESSAGE, isDemoAccountEmail } from '../utils/demoMode'
import { useAuth } from '../context/AuthContext'
import type { Supplier } from '../types/supplier'

const defaultSupplier: Supplier = {
  id: '',
  name: '',
  phone: null,
  email: null,
  address: null,
  city: null,
  is_active: true,
}

export default function SupplierPage() {
  const { user } = useAuth()
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier>(defaultSupplier)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize] = useState(8)
  const [totalCount, setTotalCount] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  useEffect(() => {
    async function loadSuppliers() {
      setIsLoading(true)
      try {
        const result = await fetchSuppliers({ search: searchTerm, limit: pageSize, offset: (page - 1) * pageSize })
        setSuppliers(result.data)
        setTotalCount(result.count)
      } catch {
        toast.error('Gagal memuat supplier.')
      } finally {
        setIsLoading(false)
      }
    }

    loadSuppliers()
  }, [page, pageSize, searchTerm])

  const refreshSuppliers = async () => {
    try {
      const result = await fetchSuppliers({ search: searchTerm, limit: pageSize, offset: (page - 1) * pageSize })
      setSuppliers(result.data)
      setTotalCount(result.count)
    } catch {
      toast.error('Gagal memuat supplier.')
    }
  }

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / pageSize)), [pageSize, totalCount])

  const handleSave = async () => {
    if (!selectedSupplier.name.trim()) {
      toast.error('Nama supplier tidak boleh kosong.')
      return
    }

    setIsSaving(true)

    const result = await upsertSupplier({
      id: selectedSupplier.id,
      name: selectedSupplier.name.trim(),
      phone: selectedSupplier.phone,
      email: selectedSupplier.email,
      address: selectedSupplier.address,
      city: selectedSupplier.city,
      is_active: selectedSupplier.is_active,
    })

    if (result.error || !result.data) {
      toast.error(result.error ?? 'Gagal menyimpan supplier.')
      setIsSaving(false)
      return
    }

    toast.success('Supplier berhasil disimpan.')
    setSelectedSupplier(defaultSupplier)
    await refreshSuppliers()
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

    const success = await deleteSupplier(pendingDeleteId)
    if (!success) {
      toast.error('Gagal menghapus supplier.')
      setConfirmOpen(false)
      setPendingDeleteId(null)
      return
    }

    toast.success('Supplier berhasil dihapus.')
    await refreshSuppliers()
    if (selectedSupplier.id === pendingDeleteId) {
      setSelectedSupplier(defaultSupplier)
    }
    setConfirmOpen(false)
    setPendingDeleteId(null)
  }

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Supplier</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Kelola daftar pemasok untuk kebutuhan inventaris.</p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedSupplier(defaultSupplier)}
            className="inline-flex items-center gap-2 rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <FiPlus className="h-4 w-4" />
            Supplier Baru
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Daftar Supplier</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Lihat semua pemasok dan kelola informasi kontak mereka.</p>
            </div>
            <label className="relative w-full lg:max-w-xs">
              <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setPage(1) }} placeholder="Cari supplier..." className="w-full rounded-3xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            </label>
          </div>

          {isLoading ? (
            <LoadingSkeleton rows={5} />
          ) : suppliers.length ? (
            <div className="overflow-hidden rounded-[2rem] border border-slate-200 dark:border-slate-800">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  <tr>
                    <th className="px-6 py-4 font-medium">Nama</th>
                    <th className="px-6 py-4 font-medium">Kota</th>
                    <th className="px-6 py-4 font-medium">Kontak</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
                  {suppliers.map((supplier) => (
                    <tr key={supplier.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900">
                      <td className="px-6 py-4 text-slate-900 dark:text-slate-100">{supplier.name}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{supplier.city ?? '-'}</td>
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                        <p>{supplier.phone ?? '-'}</p>
                        <p className="text-xs">{supplier.email ?? '-'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${supplier.is_active ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'}`}>
                          {supplier.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedSupplier(supplier)}
                            className="rounded-3xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(supplier.id)}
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
            <EmptyState title="Belum ada supplier" description="Tambahkan pemasok untuk mengelola rantai pasok produk Anda." />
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
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Form Supplier</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Tambahkan pemasok baru atau perbarui informasi supplier.</p>
          </div>

          <div className="space-y-4">
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Nama Supplier</span>
              <input
                type="text"
                value={selectedSupplier.name}
                onChange={(event) => setSelectedSupplier({ ...selectedSupplier, name: event.target.value })}
                placeholder="Masukkan nama supplier"
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">Telepon</span>
                <input
                  type="tel"
                  value={selectedSupplier.phone ?? ''}
                  onChange={(event) => setSelectedSupplier({ ...selectedSupplier, phone: event.target.value || null })}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
                />
              </label>
              <label className="space-y-2 text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-200">Kota</span>
                <input
                  type="text"
                  value={selectedSupplier.city ?? ''}
                  onChange={(event) => setSelectedSupplier({ ...selectedSupplier, city: event.target.value || null })}
                  className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
                />
              </label>
            </div>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Email</span>
              <input
                type="email"
                value={selectedSupplier.email ?? ''}
                onChange={(event) => setSelectedSupplier({ ...selectedSupplier, email: event.target.value || null })}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-200">Alamat</span>
              <textarea
                value={selectedSupplier.address ?? ''}
                onChange={(event) => setSelectedSupplier({ ...selectedSupplier, address: event.target.value || null })}
                rows={3}
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              />
            </label>

            <label className="flex items-center justify-between rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950">
              <span className="font-medium text-slate-700 dark:text-slate-200">Supplier Aktif</span>
              <input
                type="checkbox"
                checked={selectedSupplier.is_active ?? true}
                onChange={(event) => setSelectedSupplier({ ...selectedSupplier, is_active: event.target.checked })}
                className="h-5 w-5 rounded accent-brand-500"
              />
            </label>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setSelectedSupplier(defaultSupplier)}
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
              {isSaving ? 'Menyimpan...' : 'Simpan Supplier'}
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog open={confirmOpen} title="Hapus supplier?" description="Tindakan ini akan menghapus supplier yang dipilih dari basis data." onCancel={() => setConfirmOpen(false)} onConfirm={confirmDelete} />
    </div>
  )
}
