import { useMemo } from 'react'
import type { Category } from '../types/category'
import type { ProductPayload } from '../types/product'

interface ProductFormProps {
  initialValue: ProductPayload
  categories: Category[]
  isSaving: boolean
  onChange: (value: ProductPayload) => void
  onSubmit: () => void
  onCancel: () => void
  onImageChange: (file: File | null) => void
}

export default function ProductForm({
  initialValue,
  categories,
  isSaving,
  onChange,
  onSubmit,
  onCancel,
  onImageChange,
}: ProductFormProps) {
  const categoryOptions = useMemo(
    () => [{ id: '', name: 'Pilih kategori (opsional)' }, ...(Array.isArray(categories) ? categories : [])],
    [categories],
  )

  return (
    <form className="space-y-6" onSubmit={(event) => {
      event.preventDefault()
      onSubmit()
    }}>
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Nama Produk</span>
          <input
            type="text"
            value={initialValue.name}
            onChange={(event) => onChange({ ...initialValue, name: event.target.value })}
            required
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
          />
        </label>

        <label className="space-y-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Kategori</span>
          <select
            value={initialValue.category_id ?? ''}
            onChange={(event) => onChange({ ...initialValue, category_id: event.target.value || null })}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
          >
            {categoryOptions.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Harga Modal</span>
          <input
            type="number"
            min={0}
            step={1000}
            value={initialValue.cost_price}
            onChange={(event) => onChange({ ...initialValue, cost_price: Number(event.target.value) })}
            required
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
          />
        </label>

        <label className="space-y-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Harga Jual</span>
          <input
            type="number"
            min={0}
            step={1000}
            value={initialValue.sell_price}
            onChange={(event) => onChange({ ...initialValue, sell_price: Number(event.target.value) })}
            required
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
          />
        </label>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Stok</span>
          <input
            type="number"
            min={0}
            value={initialValue.stock}
            onChange={(event) => onChange({ ...initialValue, stock: Number(event.target.value) })}
            required
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
          />
        </label>

        <label className="space-y-2 text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-200">Barcode</span>
          <input
            type="text"
            value={initialValue.barcode}
            onChange={(event) => onChange({ ...initialValue, barcode: event.target.value })}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
          />
        </label>
      </div>

      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-200">Foto Produk</span>
        <input
          type="file"
          accept="image/*"
          onChange={(event) => onImageChange(event.target.files?.[0] ?? null)}
          className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition file:cursor-pointer file:border-0 file:bg-brand-500 file:px-3 file:py-2 file:text-white file:transition hover:file:bg-brand-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </label>

      <label className="space-y-2 text-sm">
        <span className="font-medium text-slate-700 dark:text-slate-200">Deskripsi</span>
        <textarea
          value={initialValue.description ?? ''}
          onChange={(event) => onChange({ ...initialValue, description: event.target.value })}
          rows={4}
          className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-900/30"
        />
      </label>

      <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center justify-center rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? 'Menyimpan...' : 'Simpan Produk'}
        </button>
      </div>
    </form>
  )
}
