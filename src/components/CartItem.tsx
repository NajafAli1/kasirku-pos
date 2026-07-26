import { formatCurrency } from '../utils/format'
import type { Product } from '../types/product'

interface CartItemProps {
  product: Product
  quantity: number
  onChangeQuantity: (qty: number) => void
  onRemove: () => void
}

export default function CartItem({ product, quantity, onChangeQuantity, onRemove }: CartItemProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 transition hover:border-brand-200 dark:border-slate-800 dark:bg-slate-950 dark:hover:border-brand-900">
      <div>
        <p className="font-medium text-slate-900 dark:text-white">{product.name}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">{product.barcode ?? '-'}</p>
        <p className="mt-1 text-xs font-semibold text-brand-600 dark:text-brand-400">{formatCurrency(product.sell_price * quantity)}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-brand-600 dark:text-slate-300"
            aria-label="Kurangi jumlah"
          >
            −
          </button>
          <input
            type="number"
            min={1}
            value={quantity}
            onChange={(e) => onChangeQuantity(Math.max(1, Number(e.target.value || 1)))}
            className="w-12 border-x border-slate-200 bg-transparent py-2 text-center text-sm text-slate-900 outline-none dark:border-slate-700 dark:text-slate-100"
          />
          <button
            type="button"
            onClick={() => onChangeQuantity(quantity + 1)}
            className="px-3 py-2 text-sm font-semibold text-slate-600 transition hover:text-brand-600 dark:text-slate-300"
            aria-label="Tambah jumlah"
          >
            +
          </button>
        </div>
        <button
          type="button"
          onClick={onRemove}
          className="rounded-2xl bg-red-100 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-200 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"
        >
          Hapus
        </button>
      </div>
    </div>
  )
}
