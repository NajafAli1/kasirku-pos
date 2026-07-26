import { useEffect, useMemo, useState } from 'react'
import { FiPlus, FiTrash2, FiSearch } from 'react-icons/fi'
import { ImagePlus, ImageOff } from 'lucide-react'
import { toast } from 'sonner'
import { deleteCategory, fetchCategories, upsertCategory, uploadCategoryImage } from '../services/categoryService'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import EmptyState from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import { CATEGORY_ICON_OPTIONS, getCategoryIcon } from '../utils/categoryIcons'
import { DEMO_DELETE_BLOCKED_MESSAGE, isDemoAccountEmail } from '../utils/demoMode'
import { useAuth } from '../context/AuthContext'
import type { Category } from '../types/category'

const defaultCategory: Category = {
  id: '',
  name: '',
  description: '',
  image_url: null,
  icon: null,
}

export default function Categories() {
  const { user } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<Category>(defaultCategory)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize] = useState(8)
  const [totalCount, setTotalCount] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)

  useEffect(() => {
    async function loadCategories() {
      setIsLoading(true)
      try {
        const result = await fetchCategories({ search: searchTerm, limit: pageSize, offset: (page - 1) * pageSize })
        setCategories(result.data)
        setTotalCount(result.count)
      } catch {
        toast.error('Gagal memuat kategori.')
      } finally {
        setIsLoading(false)
      }
    }

    loadCategories()
  }, [page, pageSize, searchTerm])

  const refreshCategories = async () => {
    try {
      const result = await fetchCategories({ search: searchTerm, limit: pageSize, offset: (page - 1) * pageSize })
      setCategories(result.data)
      setTotalCount(result.count)
    } catch {
      toast.error('Gagal memuat kategori.')
    }
  }

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / pageSize)), [pageSize, totalCount])

  const handleSave = async () => {
    setIsSaving(true)

    if (!selectedCategory.name.trim()) {
      toast.error('Nama kategori tidak boleh kosong.')
      setIsSaving(false)
      return
    }

    try {
      let imageUrl = selectedCategory.image_url ?? null
      if (imageFile) {
        const uploadedUrl = await uploadCategoryImage(imageFile, selectedCategory.id || 'new-category')
        if (uploadedUrl) {
          imageUrl = uploadedUrl
        }
      }

      const result = await upsertCategory({ id: selectedCategory.id, name: selectedCategory.name.trim(), description: selectedCategory.description?.trim() || null, image_url: imageUrl, icon: selectedCategory.icon ?? null })
      if (result.error || !result.data) {
        toast.error(result.error ?? 'Gagal menyimpan kategori.')
        setIsSaving(false)
        return
      }

      toast.success('Kategori berhasil disimpan.')
      setSelectedCategory(defaultCategory)
      setImageFile(null)
      await refreshCategories()
    } catch {
      toast.error('Gagal menyimpan kategori.')
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (isDemoAccountEmail(user?.email)) {
      toast.error(DEMO_DELETE_BLOCKED_MESSAGE)
      return
    }
    setPendingDeleteId(id)
    setConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (!pendingDeleteId) {
      return
    }

    const success = await deleteCategory(pendingDeleteId)
    if (!success) {
      toast.error('Gagal menghapus kategori.')
      setConfirmOpen(false)
      setPendingDeleteId(null)
      return
    }

    toast.success('Kategori berhasil dihapus.')
    await refreshCategories()
    if (selectedCategory.id === pendingDeleteId) {
      setSelectedCategory(defaultCategory)
    }
    setConfirmOpen(false)
    setPendingDeleteId(null)
  }

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Kategori</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Kelola kategori produk agar inventaris tetap teratur.</p>
          </div>
          <button
            type="button"
            onClick={() => setSelectedCategory(defaultCategory)}
            className="inline-flex items-center gap-2 rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <FiPlus className="h-4 w-4" />
            Kategori Baru
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Daftar Kategori</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Kelola kategori produk yang akan digunakan di master produk.</p>
            </div>
            <label className="relative w-full lg:max-w-xs">
              <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={searchTerm} onChange={(event) => { setSearchTerm(event.target.value); setPage(1) }} placeholder="Cari kategori..." className="w-full rounded-3xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            </label>
          </div>

          {isLoading ? (
            <LoadingSkeleton rows={5} />
          ) : categories.length ? (
            <div className="space-y-3">
              {categories.map((category) => {
                const CategoryIcon = getCategoryIcon(category.icon)
                return (
                <div key={category.id} className="flex flex-col gap-3 rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-200 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-brand-900 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                      {category.image_url ? (
                        <img src={category.image_url} alt={category.name} className="h-10 w-10 rounded-xl object-cover" />
                      ) : category.icon ? (
                        <CategoryIcon className="h-5 w-5" />
                      ) : (
                        <ImageOff className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{category.name}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{category.description || 'Tidak ada deskripsi'}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => setSelectedCategory(category)} className="rounded-3xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200">Edit</button>
                    <button type="button" onClick={() => handleDelete(category.id)} className="rounded-3xl bg-red-100 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-200 dark:bg-red-950 dark:text-red-300"><FiTrash2 className="inline-block h-4 w-4" /> Hapus</button>
                  </div>
                </div>
                )
              })}
            </div>
          ) : (
            <EmptyState title="Belum ada kategori" description="Tambahkan data kategori untuk mengisi master produk Anda." />
          )}

          <div className="mt-6 flex items-center justify-between">
            <p className="text-sm text-slate-500 dark:text-slate-400">Halaman {page} dari {totalPages}</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-3xl border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">Sebelumnya</button>
              <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} className="rounded-3xl border border-slate-300 px-3 py-2 text-sm disabled:opacity-50">Berikutnya</button>
            </div>
          </div>
        </section>

        <section className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Form Kategori</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Tambahkan atau edit nama kategori yang digunakan di produk.</p>
          </div>

          <label className="space-y-2 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">Nama Kategori</span>
            <input
              type="text"
              value={selectedCategory.name}
              onChange={(event) => setSelectedCategory({ ...selectedCategory, name: event.target.value })}
              placeholder="Masukkan nama kategori"
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
            />
          </label>

          <label className="mt-4 space-y-2 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">Deskripsi</span>
            <textarea value={selectedCategory.description ?? ''} onChange={(event) => setSelectedCategory({ ...selectedCategory, description: event.target.value })} rows={3} className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30" />
          </label>

          <div className="mt-4 space-y-2 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">Icon Kategori</span>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-3">
              {CATEGORY_ICON_OPTIONS.map(({ key, label, Icon }) => (
                <button
                  key={key}
                  type="button"
                  title={label}
                  onClick={() => setSelectedCategory({ ...selectedCategory, icon: selectedCategory.icon === key ? null : key })}
                  className={`flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-3 text-center text-[11px] font-medium leading-tight transition ${
                    selectedCategory.icon === key
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-brand-300 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                  }`}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="line-clamp-2 break-words">{label}</span>
                </button>
              ))}
            </div>
          </div>

          <label className="mt-4 space-y-2 text-sm">
            <span className="font-medium text-slate-700 dark:text-slate-200">Atau unggah gambar sendiri (opsional)</span>
            <input type="file" accept="image/*" onChange={(event) => setImageFile(event.target.files?.[0] ?? null)} className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition file:mr-3 file:cursor-pointer file:rounded-3xl file:border-0 file:bg-brand-500 file:px-3 file:py-2 file:text-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            <span className="block text-xs text-slate-400 dark:text-slate-500">Jika ada gambar yang diunggah, gambar akan ditampilkan menggantikan icon.</span>
          </label>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setSelectedCategory(defaultCategory)}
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
              {isSaving ? 'Menyimpan...' : 'Simpan Kategori'}
            </button>
          </div>
        </section>
      </div>

      <ConfirmDialog open={confirmOpen} title="Hapus kategori?" description="Tindakan ini akan menghapus kategori yang dipilih dari basis data." onCancel={() => setConfirmOpen(false)} onConfirm={confirmDelete} />
    </div>
  )
}
