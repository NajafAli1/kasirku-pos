import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useTheme } from '../../context/ThemeContext'
import { formatCurrency } from '../../utils/format'
import type { TopCategoryPoint } from '../../types/dashboard'

interface TopCategoriesChartProps {
  data: TopCategoryPoint[]
}

const COLORS = ['#0e9f6e', '#31c48d', '#84e1bc', '#057a55', '#046c4e']

export default function TopCategoriesChart({ data }: TopCategoriesChartProps) {
  const { mode } = useTheme()

  if (!data.length) {
    return <p className="text-sm text-slate-500 dark:text-slate-400">Belum ada data kategori terlaris.</p>
  }

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} stroke="none" />
            ))}
          </Pie>
          <Legend
            verticalAlign="bottom"
            height={48}
            formatter={(value) => <span className={mode === 'dark' ? 'text-slate-300' : 'text-slate-600'}>{value}</span>}
          />
          <Tooltip
            contentStyle={{ background: mode === 'dark' ? '#0f172a' : '#ffffff', border: `1px solid ${mode === 'dark' ? '#1e293b' : '#e2e8f0'}`, borderRadius: 16 }}
            formatter={(value) => [formatCurrency(Number(value)), 'Pendapatan']}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
