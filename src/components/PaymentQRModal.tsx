import { QRCodeSVG } from 'qrcode.react'
import { formatCurrency } from '../utils/format'

interface PaymentQRModalProps {
  invoiceId: string
  totalAmount: number
  timestamp: string
  isSubmitting: boolean
  onConfirmPayment: () => void
  onCancel: () => void
}

export default function PaymentQRModal({
  invoiceId,
  totalAmount,
  timestamp,
  isSubmitting,
  onConfirmPayment,
  onCancel,
}: PaymentQRModalProps) {
  const qrValue = JSON.stringify({
    type: 'KASIRKU_QRIS_SIMULATION',
    invoice_id: invoiceId,
    total_amount: totalAmount,
    timestamp,
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 animate-fade-in">
      <div className="w-full max-w-sm rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 animate-slide-up dark:bg-slate-900 dark:shadow-slate-950/40">
        <div className="text-center">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Pembayaran QRIS</h2>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-amber-600 dark:text-amber-400">
            Simulasi — bukan payment gateway sungguhan
          </p>
        </div>

        <div className="mt-5 flex justify-center">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800">
            <QRCodeSVG value={qrValue} size={200} />
          </div>
        </div>

        <div className="mt-5 space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">No. Invoice</span>
            <span className="font-medium text-slate-900 dark:text-slate-100">{invoiceId}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-500 dark:text-slate-400">Total</span>
            <strong className="text-slate-900 dark:text-white">{formatCurrency(totalAmount)}</strong>
          </div>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          Scan QR ini hanya untuk demo alur. Transaksi baru tersimpan setelah pembayaran disimulasikan.
        </p>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onConfirmPayment}
            className="inline-flex items-center justify-center rounded-3xl bg-brand-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Memproses...' : 'Simulasikan Pembayaran Berhasil'}
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancel}
            className="inline-flex items-center justify-center rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  )
}
