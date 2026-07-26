import { useEffect, useMemo, useState } from 'react'
import { FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi'
import { toast } from 'sonner'
import { fetchCategories } from '../services/categoryService'
import { deleteProduct, fetchProductsPaged, uploadProductImage, upsertProduct } from '../services/productService'
import { formatCurrency, formatNumber } from '../utils/format'
import { getCategoryIcon } from '../utils/categoryIcons'
import { DEMO_DELETE_BLOCKED_MESSAGE, isDemoAccountEmail } from '../utils/demoMode'
import { useAuth } from '../context/AuthContext'
import ProductForm from '../components/ProductForm'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import EmptyState from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import type { Category } from '../types/category'
import type { Product, ProductPayload } from '../types/product'

const defaultProductPayload: ProductPayload = {
  name: '',
  barcode: '',
  cost_price: 0,
  sell_price: 0,
  stock: 0,
  category_id: null,
  image_url: null,
  description: null,
}

const PAGE_SIZE = 8

export default function Products() {
  const { user } = useAuth()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedProduct, setSelectedProduct] = useState<ProductPayload>(defaultProductPayload)
  const [isSaving, setIsSaving] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null)

  const categoryIconById = useMemo(() => {
    const map = new Map<string, string | null | undefined>()
    categories.forEach((category) => map.set(category.id, category.icon))
    return map
  }, [categories])

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / PAGE_SIZE)), [totalCount])

  const loadProducts = async () => {
    setIsLoading(true)
    try {
      const result = await fetchProductsPaged({ search: searchTerm, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE })
      setProducts(result.data)
      setTotalCount(result.count)
    } catch {
      toast.error('Gagal memuat produk.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, searchTerm])

  useEffect(() => {
    async function loadCategories() {
      try {
        const categoryResult = await fetchCategories({ limit: 100 })
        setCategories(Array.isArray(categoryResult?.data) ? categoryResult.data : [])
      } catch {
        toast.error('Gagal memuat kategori.')
      }
    }
    loadCategories()
  }, [])

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct({
      id: product.id,
      name: product.name,
      barcode: product.barcode ?? '',
      cost_price: product.cost_price,
      sell_price: product.sell_price,
      stock: product.stock,
      category_id: product.category_id,
      image_url: product.image_url ?? null,
      description: product.description ?? null,
    })
  }

  const handleResetForm = () => {
    setSelectedProduct(defaultProductPayload)
    setImageFile(null)
  }

  const handleSaveProduct = async () => {
    setIsSaving(true)

    try {
      const savedResult = await upsertProduct(selectedProduct)
      if (savedResult.error || !savedResult.data) {
        throw new Error(savedResult.error ?? 'Gagal menyimpan data produk')
      }

      const savedProduct = savedResult.data

      if (imageFile) {
        const publicUrl = await uploadProductImage(imageFile, savedProduct.id)
        if (publicUrl) {
          await upsertProduct({ ...selectedProduct, id: savedProduct.id, image_url: publicUrl })
        }
      }

      toast.success('Produk berhasil disimpan.')
      setSelectedProduct(defaultProductPayload)
      setImageFile(null)
      await loadProducts()
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan produk. Pastikan semua data valid.'
      toast.error(message)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteProduct = (id: string) => {
    if (isDemoAccountEmail(user?.email)) {
      toast.error(DEMO_DELETE_BLOCKED_MESSAGE)
      return
    }
    setPendingDeleteId(id)
    setConfirmOpen(true)
  }

  const confirmDelete = async () => {
    if (!pendingDeleteId) return

    const success = await deleteProduct(pendingDeleteId)
    if (!success) {
      toast.error('Gagal menghapus produk.')
      setConfirmOpen(false)
      setPendingDeleteId(null)
      return
    }

    toast.success('Produk berhasil dihapus.')
    if (selectedProduct.id === pendingDeleteId) {
      handleResetForm()
    }
    setConfirmOpen(false)
    setPendingDeleteId(null)
    await loadProducts()
  }

  return (
    <div className="space-y-8">
      <div className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Master Produk</h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Kelola daftar produk, stok, harga, dan informasi kategori.</p>
          </div>
          <button
            type="button"
            onClick={handleResetForm}
            className="inline-flex items-center gap-2 rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <FiPlus className="h-4 w-4" />
            Produk Baru
          </button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Daftar Produk</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Cari produk berdasarkan nama untuk mempercepat manajemen.</p>
            </div>
            <div className="relative w-full max-w-sm">
              <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => { setSearchTerm(event.target.value); setPage(1) }}
                placeholder="Cari produk..."
                className="w-full rounded-3xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
              />
            </div>
          </div>

          {isLoading ? (
            <LoadingSkeleton rows={5} />
          ) : products.length ? (
            <div className="overflow-hidden rounded-[2rem] border border-slate-200 dark:border-slate-800">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                  <tr>
                    <th className="px-6 py-4 font-medium">Nama</th>
                    <th className="px-6 py-4 font-medium">Kategori</th>
                    <th className="px-6 py-4 font-medium">Stok</th>
                    <th className="px-6 py-4 font-medium">Harga Jual</th>
                    <th className="px-6 py-4 font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950">
                  {products.map((product) => {
                    const CategoryIcon = getCategoryIcon(product.category_id ? categoryIconById.get(product.category_id) : null)
                    return (
                      <tr key={product.id} className="transition hover:bg-slate-50 dark:hover:bg-slate-900">
                        <td className="px-6 py-4 text-slate-900 dark:text-slate-100">{product.name}</td>
                        <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                          {product.category_name ? (
                            <span className="inline-flex items-center gap-1.5">
                              <CategoryIcon className="h-3.5 w-3.5 text-brand-500" />
                              {product.category_name}
                            </span>
                          ) : '-'}
                        </td>
                        <td className={`px-6 py-4 ${product.stock < 5 ? 'font-semibold text-amber-600 dark:text-amber-400' : 'text-slate-900 dark:text-slate-100'}`}>{formatNumber(product.stock)}</td>
                        <td className="px-6 py-4 text-slate-900 dark:text-slate-100">{formatCurrency(product.sell_price)}</td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleSelectProduct(product)}
                              className="rounded-3xl bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(product.id)}
                              className="rounded-3xl bg-red-100 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-200 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"
                            >
                              <FiTrash2 className="inline-block h-4 w-4" /> Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="Tidak ada produk" description="Coba ubah kata kunci pencarian atau tambahkan produk baru." />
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
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Form Produk</h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Tambahkan produk baru atau perbarui data yang sudah ada.</p>
            </div>
          </div>

          <ProductForm
            initialValue={selectedProduct}
            categories={categories}
            isSaving={isSaving}
            onChange={setSelectedProduct}
            onSubmit={handleSaveProduct}
            onCancel={handleResetForm}
            onImageChange={setImageFile}
          />
        </section>
      </div>

      <ConfirmDialog open={confirmOpen} title="Hapus produk?" description="Tindakan ini akan menghapus produk yang dipilih dari basis data." onCancel={() => setConfirmOpen(false)} onConfirm={confirmDelete} />
    </div>
  )
}
