import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useTheme } from '../../context/ThemeContext'
import type { TopProductPoint } from '../../types/dashboard'

interface TopProductsChartProps {
  data: TopProductPoint[]
}

export default function TopProductsChart({ data }: TopProductsChartProps) {
  const { mode } = useTheme()
  const gridColor = mode === 'dark' ? '#1e293b' : '#e2e8f0'
  const tickColor = mode === 'dark' ? '#94a3b8' : '#64748b'

  if (!data.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Belum ada data penjualan produk.</p>
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 0, bottom: 4 }}>
          <CartesianGrid horizontal={false} stroke={gridColor} strokeDasharray="4 8" />
          <XAxis type="number" tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis dataKey="name" type="category" width={120} tick={{ fill: tickColor, fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            cursor={{ fill: mode === 'dark' ? '#1e293b' : '#f1f5f9' }}
            contentStyle={{ background: mode === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${gridColor}`, borderRadius: 16 }}
            formatter={(value) => [`${value} terjual`, 'Qty']}
          />
          <Bar dataKey="qty" fill="#0e9f6e" radius={[0, 8, 8, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
