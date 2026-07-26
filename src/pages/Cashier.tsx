import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { FiSearch } from 'react-icons/fi'
import { ScanLine, Star } from 'lucide-react'
import { toast } from 'sonner'
import { fetchBestsellers, fetchProducts } from '../services/productService'
import { fetchCustomers } from '../services/customerService'
import { createSale } from '../services/transactionService'
import CartItem from '../components/CartItem'
import PaymentQRModal from '../components/PaymentQRModal'
import { formatCurrency } from '../utils/format'
import type { Product } from '../types/product'
import type { Customer } from '../types/customer'
import type { PaymentMethod, SalePayload } from '../types/sale'

export default function Cashier() {
  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [bestsellers, setBestsellers] = useState<Product[]>([])
  const [query, setQuery] = useState('')
  const [scanInput, setScanInput] = useState('')
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([])
  const [customerId, setCustomerId] = useState<string | null>(null)
  const [discountAmount, setDiscountAmount] = useState<number>(0)
  const [taxPercent, setTaxPercent] = useState<number>(0)
  const [note, setNote] = useState<string>('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [qrisPayload, setQrisPayload] = useState<SalePayload | null>(null)
  const [qrisInvoiceId, setQrisInvoiceId] = useState('')
  const [qrisTimestamp, setQrisTimestamp] = useState('')

  useEffect(() => {
    async function load() {
      const [p, c, b] = await Promise.all([fetchProducts(), fetchCustomers(), fetchBestsellers(6)])
      setProducts(Array.isArray(p) ? p : [])
      setCustomers(Array.isArray(c) ? c : [])
      setBestsellers(Array.isArray(b) ? b : [])
    }
    load()
  }, [])

  const filtered = useMemo(() => {
    const safeProducts = Array.isArray(products) ? products : []
    const q = query.trim().toLowerCase()
    if (!q) return safeProducts
    return safeProducts.filter((p) => p.name.toLowerCase().includes(q) || (p.barcode ?? '').includes(q))
  }, [products, query])

  function addToCart(product: Product) {
    setCart((cur) => {
      const existing = cur.find((c) => c.product.id === product.id)
      if (existing) {
        return cur.map((c) => (c.product.id === product.id ? { ...c, qty: c.qty + 1 } : c))
      }
      return [{ product, qty: 1 }, ...cur]
    })
  }

  function updateQty(productId: string, qty: number) {
    setCart((cur) => cur.map((c) => (c.product.id === productId ? { ...c, qty } : c)))
  }

  function removeFromCart(productId: string) {
    setCart((cur) => cur.filter((c) => c.product.id !== productId))
  }

  function handleScanSubmit(event: FormEvent) {
    event.preventDefault()
    const code = scanInput.trim()
    if (!code) return

    const match = products.find((p) => p.barcode === code)
    if (!match) {
      toast.error(`Barcode "${code}" tidak ditemukan.`)
      setScanInput('')
      return
    }

    addToCart(match)
    toast.success(`${match.name} ditambahkan lewat scan.`)
    setScanInput('')
  }

  const subtotal = useMemo(() => cart.reduce((s, c) => s + c.product.sell_price * c.qty, 0), [cart])
  const totalItems = useMemo(() => cart.reduce((s, c) => s + c.qty, 0), [cart])
  const discount = Math.max(0, discountAmount)
  const tax = Math.max(0, (subtotal - discount) * (taxPercent / 100))
  const total = Math.max(0, subtotal - discount + tax)

  function buildSalePayload(method: PaymentMethod): SalePayload {
    return {
      customer_id: customerId ?? null,
      total_amount: Math.round(total),
      total_items: totalItems,
      discount_amount: Math.round(discount),
      tax_amount: Math.round(tax),
      note: note || null,
      payment_method: method,
      items: cart.map((c) => ({ product_id: c.product.id, quantity: c.qty, price: c.product.sell_price })),
    }
  }

  async function submitSale(salePayload: SalePayload) {
    setIsProcessing(true)

    const result = await createSale(salePayload)
    if (!result) {
      toast.error('Gagal melakukan checkout. Coba lagi.')
      setIsProcessing(false)
      return
    }

    toast.success('Transaksi berhasil disimpan.')
    setCart([])
    setDiscountAmount(0)
    setTaxPercent(0)
    setNote('')
    setCustomerId(null)
    // refresh products stock
    const refreshed = await fetchProducts()
    setProducts(Array.isArray(refreshed) ? refreshed : [])
    setIsProcessing(false)
  }

  async function handleCheckout() {
    if (!cart.length) {
      toast.error('Keranjang kosong')
      return
    }

    const salePayload = buildSalePayload(paymentMethod)

    if (paymentMethod === 'cash') {
      await submitSale(salePayload)
      return
    }

    // QRIS: tampilkan modal simulasi dulu, transaksi disimpan setelah dikonfirmasi
    setQrisPayload(salePayload)
    setQrisInvoiceId(`QRIS-${Date.now()}`)
    setQrisTimestamp(new Date().toISOString())
  }

  async function handleConfirmQrisPayment() {
    if (!qrisPayload) return
    await submitSale(qrisPayload)
    setQrisPayload(null)
    setQrisInvoiceId('')
    setQrisTimestamp('')
  }

  function handleCancelQrisPayment() {
    setQrisPayload(null)
    setQrisInvoiceId('')
    setQrisTimestamp('')
  }

  return (
    <div className="space-y-6">
      <header className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Kasir</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Tambahkan produk ke keranjang, atur diskon/pajak, dan lakukan checkout.</p>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <section className="rounded-[2rem] bg-white p-6 shadow-sm dark:bg-slate-900">
          {bestsellers.length > 0 && (
            <div className="mb-5">
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                <Star className="h-4 w-4 text-amber-500" />
                Produk Terlaris
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {bestsellers.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => addToCart(p)}
                    className="flex shrink-0 flex-col items-start rounded-2xl border border-brand-200 bg-brand-50 px-4 py-2 text-left transition hover:border-brand-400 hover:bg-brand-100 dark:border-brand-900/50 dark:bg-brand-950/30 dark:hover:bg-brand-900/40"
                  >
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">{p.name}</span>
                    <span className="text-[11px] text-brand-700 dark:text-brand-300">{formatCurrency(p.sell_price)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <form onSubmit={handleScanSubmit} className="mb-3 flex items-center gap-3">
            <ScanLine className="text-slate-400" />
            <input
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              placeholder="Scan barcode (simulasi) lalu tekan Enter..."
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </form>

          <div className="mb-4 flex items-center gap-3">
            <FiSearch className="text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari produk..."
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="grid gap-3">
            {filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => addToCart(p)}
                className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-brand-200 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-950 dark:hover:bg-slate-900"
              >
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">{p.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{p.barcode ?? '-'}</p>
                </div>
                <div className="text-sm text-slate-700 dark:text-slate-200">{formatCurrency(p.sell_price)}</div>
              </button>
            ))}
          </div>
        </section>

        <aside className="rounded-[2rem] bg-white p-6 shadow-sm dark:bg-slate-900">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Keranjang</h2>

          <div className="mt-4 space-y-3">
            {cart.length ? (
              cart.map((c) => (
                <CartItem
                  key={c.product.id}
                  product={c.product}
                  quantity={c.qty}
                  onChangeQuantity={(qty) => updateQty(c.product.id, qty)}
                  onRemove={() => removeFromCart(c.product.id)}
                />
              ))
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Keranjang kosong.</p>
            )}
          </div>

          <div className="mt-6 space-y-3">
            <label className="text-sm">
              <span className="text-sm text-slate-700 dark:text-slate-200">Pelanggan (opsional)</span>
              <select value={customerId ?? ''} onChange={(e) => setCustomerId(e.target.value || null)} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
                <option value="">Pilih pelanggan</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>

            <label className="text-sm">
              <span className="text-sm text-slate-700 dark:text-slate-200">Diskon (Rp)</span>
              <input type="number" value={discountAmount} onChange={(e) => setDiscountAmount(Number(e.target.value || 0))} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            </label>

            <label className="text-sm">
              <span className="text-sm text-slate-700 dark:text-slate-200">Pajak (%)</span>
              <input type="number" value={taxPercent} onChange={(e) => setTaxPercent(Number(e.target.value || 0))} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            </label>

            <label className="text-sm">
              <span className="text-sm text-slate-700 dark:text-slate-200">Catatan</span>
              <input type="text" value={note} onChange={(e) => setNote(e.target.value)} className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100" />
            </label>

            <div className="text-sm">
              <span className="text-sm text-slate-700 dark:text-slate-200">Metode Pembayaran</span>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('cash')}
                  className={`rounded-3xl border px-4 py-3 text-sm font-semibold transition ${
                    paymentMethod === 'cash'
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                  }`}
                >
                  Tunai
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('qris')}
                  className={`rounded-3xl border px-4 py-3 text-sm font-semibold transition ${
                    paymentMethod === 'qris'
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200'
                  }`}
                >
                  QRIS
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex justify-between">
                <span className="text-sm text-slate-600">Subtotal</span>
                <strong>{formatCurrency(subtotal)}</strong>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-sm text-slate-600">Diskon</span>
                <strong>-{formatCurrency(discount)}</strong>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-sm text-slate-600">Pajak</span>
                <strong>{formatCurrency(tax)}</strong>
              </div>
              <div className="flex justify-between mt-4 border-t pt-3">
                <span className="text-sm text-slate-600">Total</span>
                <strong className="text-lg">{formatCurrency(total)}</strong>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={() => { setCart([]); toast('Keranjang dibersihkan') }} className="rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-900">Bersihkan</button>
              <button disabled={isProcessing} onClick={handleCheckout} className="rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60">{isProcessing ? 'Memproses...' : 'Checkout'}</button>
            </div>
          </div>
        </aside>
      </div>

      {qrisPayload && (
        <PaymentQRModal
          invoiceId={qrisInvoiceId}
          totalAmount={qrisPayload.total_amount}
          timestamp={qrisTimestamp}
          isSubmitting={isProcessing}
          onConfirmPayment={handleConfirmQrisPayment}
          onCancel={handleCancelQrisPayment}
        />
      )}
    </div>
  )
}
