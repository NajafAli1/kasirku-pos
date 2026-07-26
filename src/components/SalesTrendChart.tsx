import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useTheme } from '../context/ThemeContext'
import { formatCurrency } from '../utils/format'
import type { SaleTrendPoint } from '../types/dashboard'

interface SalesTrendChartProps {
  points: SaleTrendPoint[]
}

export default function SalesTrendChart({ points }: SalesTrendChartProps) {
  const { mode } = useTheme()
  const gridColor = mode === 'dark' ? '#1e293b' : '#334155'
  const tickColor = mode === 'dark' ? '#94a3b8' : '#cbd5e1'

  return (
    <div className="overflow-hidden rounded-[2rem] bg-slate-950/80 p-6 text-slate-100 shadow-lg shadow-slate-950/30">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.28em] text-brand-300">Grafik Penjualan</p>
          <h3 className="mt-2 text-xl font-semibold">7 Hari Terakhir</h3>
        </div>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="salesTrendFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#31c48d" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#31c48d" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="4 8" />
            <XAxis dataKey="label" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} width={36} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} />
            <Tooltip
              contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: 16, color: '#f1f5f9' }}
              formatter={(value) => [formatCurrency(Number(value)), 'Penjualan']}
            />
            <Area type="monotone" dataKey="value" stroke="#31c48d" strokeWidth={2.5} fill="url(#salesTrendFill)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
