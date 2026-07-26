import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useTheme } from '../../context/ThemeContext'
import { formatCurrency } from '../../utils/format'
import type { MonthlyRevenuePoint } from '../../types/dashboard'

interface MonthlyRevenueChartProps {
  data: MonthlyRevenuePoint[]
}

export default function MonthlyRevenueChart({ data }: MonthlyRevenueChartProps) {
  const { mode } = useTheme()
  const gridColor = mode === 'dark' ? '#1e293b' : '#e2e8f0'
  const tickColor = mode === 'dark' ? '#94a3b8' : '#64748b'

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={gridColor} strokeDasharray="4 8" />
          <XAxis dataKey="label" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} width={40} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} />
          <Tooltip
            cursor={{ fill: mode === 'dark' ? '#1e293b' : '#f1f5f9' }}
            contentStyle={{ background: mode === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${gridColor}`, borderRadius: 16 }}
            formatter={(value) => [formatCurrency(Number(value)), 'Pendapatan']}
          />
          <Bar dataKey="value" fill="#0e9f6e" radius={[8, 8, 0, 0]} maxBarSize={36} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
