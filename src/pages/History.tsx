import { Fragment, useEffect, useMemo, useState } from 'react'
import { FiChevronDown, FiChevronUp, FiSearch } from 'react-icons/fi'
import { toast } from 'sonner'
import { fetchSalesHistory } from '../services/transactionService'
import { formatCurrency } from '../utils/format'
import LoadingSkeleton from '../components/ui/LoadingSkeleton'
import EmptyState from '../components/ui/EmptyState'
import type { PaymentMethod, SaleHistoryRow, SaleStatus } from '../types/sale'

const PAGE_SIZE = 10

const STATUS_LABEL: Record<SaleStatus, string> = {
  completed: 'Selesai',
  pending: 'Pending',
  cancelled: 'Dibatalkan',
}

const STATUS_BADGE: Record<SaleStatus, string> = {
  completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
  pending: 'bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300',
}

function formatDate(value: string | null) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium' }).format(new Date(value))
}

function formatTime(value: string | null) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' }).format(new Date(value))
}

export default function History() {
  const [rows, setRows] = useState<SaleHistoryRow[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | ''>('')
  const [status, setStatus] = useState<SaleStatus | ''>('')
  const [page, setPage] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    async function load() {
      setIsLoading(true)
      try {
        const result = await fetchSalesHistory({
          search: searchTerm,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
          paymentMethod: paymentMethod || undefined,
          status: status || undefined,
          limit: PAGE_SIZE,
          offset: (page - 1) * PAGE_SIZE,
        })
        setRows(result.data)
        setTotalCount(result.count)
      } catch {
        toast.error('Gagal memuat riwayat transaksi.')
      } finally {
        setIsLoading(false)
      }
    }
    load()
  }, [searchTerm, dateFrom, dateTo, paymentMethod, status, page])

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / PAGE_SIZE)), [totalCount])

  function resetFilters() {
    setSearchTerm('')
    setDateFrom('')
    setDateTo('')
    setPaymentMethod('')
    setStatus('')
    setPage(1)
  }

  return (
    <div className="space-y-6">
      <header className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Riwayat Transaksi</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Lihat riwayat transaksi yang tersimpan dengan filter tanggal, metode pembayaran, dan status.</p>
      </header>

      <section className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
        <div className="grid gap-4 lg:grid-cols-5">
          <label className="relative lg:col-span-2">
            <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1) }}
              placeholder="Cari pelanggan atau catatan..."
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1) }}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <input
            type="date"
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(1) }}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <select
            value={paymentMethod}
            onChange={(e) => { setPaymentMethod(e.target.value as PaymentMethod | ''); setPage(1) }}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Semua Metode</option>
            <option value="cash">Tunai</option>
            <option value="qris">QRIS</option>
          </select>
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value as SaleStatus | ''); setPage(1) }}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            <option value="">Semua Status</option>
            <option value="completed">Selesai</option>
            <option value="pending">Pending</option>
            <option value="cancelled">Dibatalkan</option>
          </select>
        </div>
        <div className="mt-3 flex justify-end">
          <button type="button" onClick={resetFilters} className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">Reset filter</button>
        </div>
      </section>

      <section className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
        {isLoading ? (
          <LoadingSkeleton rows={6} />
        ) : rows.length ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3 font-medium">Tanggal</th>
                  <th className="px-4 py-3 font-medium">Jam</th>
                  <th className="px-4 py-3 font-medium">Kasir</th>
                  <th className="px-4 py-3 font-medium">Pelanggan</th>
                  <th className="px-4 py-3 font-medium">Item</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-4 py-3 font-medium">Metode</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.map((row) => (
                  <Fragment key={row.id}>
                    <tr className="cursor-pointer transition hover:bg-slate-50 dark:hover:bg-slate-900" onClick={() => setExpandedId((current) => (current === row.id ? null : row.id))}>
                      <td className="px-4 py-3 text-slate-900 dark:text-slate-100">{formatDate(row.created_at)}</td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{formatTime(row.created_at)}</td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.cashier_name ?? '-'}</td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.customer_name ?? 'Umum'}</td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.total_items}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">{formatCurrency(row.total_amount)}</td>
                      <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{row.payment_method === 'qris' ? 'QRIS' : 'Tunai'}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_BADGE[row.status]}`}>{STATUS_LABEL[row.status]}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-400">
                        {expandedId === row.id ? <FiChevronUp /> : <FiChevronDown />}
                      </td>
                    </tr>
                    {expandedId === row.id && (
                      <tr className="animate-fade-in bg-slate-50 dark:bg-slate-950">
                        <td colSpan={9} className="px-4 py-4">
                          <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                            <div className="space-y-1">
                              {row.items.map((item, index) => (
                                <div key={index} className="flex justify-between text-sm">
                                  <span className="text-slate-600 dark:text-slate-300">{item.product_name} × {item.quantity}</span>
                                  <span className="text-slate-900 dark:text-slate-100">{formatCurrency(item.price * item.quantity)}</span>
                                </div>
                              ))}
                            </div>
                            <div className="min-w-[200px] space-y-1 text-sm">
                              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Subtotal</span><span>{formatCurrency(row.subtotal)}</span></div>
                              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Diskon</span><span>-{formatCurrency(row.discount_amount)}</span></div>
                              <div className="flex justify-between"><span className="text-slate-500 dark:text-slate-400">Pajak</span><span>{formatCurrency(row.tax_amount)}</span></div>
                              <div className="flex justify-between border-t border-slate-200 pt-1 font-semibold dark:border-slate-800"><span>Total</span><span>{formatCurrency(row.total_amount)}</span></div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Belum ada transaksi" description="Riwayat transaksi akan muncul di sini setelah checkout dilakukan di halaman Kasir." />
        )}

        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-slate-500 dark:text-slate-400">Halaman {page} dari {totalPages}</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-3xl border border-slate-300 px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700">Sebelumnya</button>
            <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} className="rounded-3xl border border-slate-300 px-3 py-2 text-sm disabled:opacity-50 dark:border-slate-700">Berikutnya</button>
          </div>
        </div>
      </section>
    </div>
  )
}
