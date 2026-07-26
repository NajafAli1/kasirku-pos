import { useEffect, useMemo, useState } from 'react'
import { FiBarChart2, FiDollarSign, FiPackage, FiTrendingUp } from 'react-icons/fi'
import { Layers, Receipt, ShoppingBag, Truck, Users } from 'lucide-react'
import { fetchDashboardStats } from '../services/dashboardService'
import { getMyProfile } from '../services/profileService'
import { useAuth } from '../context/AuthContext'
import { formatCurrency, formatNumber } from '../utils/format'
import SalesTrendChart from '../components/SalesTrendChart'
import TopProductsChart from '../components/charts/TopProductsChart'
import TopCategoriesChart from '../components/charts/TopCategoriesChart'
import MonthlyRevenueChart from '../components/charts/MonthlyRevenueChart'
import StatCard from '../components/StatCard'
import type { DashboardStats } from '../types/dashboard'

const defaultStats: DashboardStats = {
  salesToday: 0,
  totalRevenue: 0,
  productsSold: 0,
  lowStockProducts: [],
  salesTrend: [],
  totalProducts: 0,
  totalCategories: 0,
  totalSuppliers: 0,
  totalCustomers: 0,
  topProducts: [],
  topCategories: [],
  monthlyRevenue: [],
}

function getGreeting(hour: number) {
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

const roleLabels: Record<string, string> = {
  admin: 'Administrator',
  user: 'Kasir',
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<DashboardStats>(defaultStats)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [now, setNow] = useState(new Date())
  const [profile, setProfile] = useState<{ full_name: string | null; role: string | null } | null>(null)

  useEffect(() => {
    async function loadStats() {
      setIsLoading(true)
      setError('')
      try {
        const data = await fetchDashboardStats()
        setStats(data)
      } catch (err) {
        setError('Gagal memuat data dashboard. Silakan coba lagi.')
      } finally {
        setIsLoading(false)
      }
    }

    loadStats()
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!user?.id) return
    getMyProfile(user.id).then(setProfile)
  }, [user?.id])

  const dateLabel = useMemo(() => new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(now), [now])
  const timeLabel = useMemo(() => new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(now), [now])
  const greeting = getGreeting(now.getHours())
  const displayName = profile?.full_name || user?.email || 'Pengguna'
  const roleKey = profile?.role ?? 'user'
  const displayRole = roleLabels[roleKey] ?? roleKey

  return (
    <div className="space-y-8">
      <section className="w-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-600 via-slate-900 to-slate-950 p-8 text-white shadow-2xl shadow-slate-950/20 sm:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-4">
            <p className="text-sm uppercase tracking-[0.32em] text-brand-200">{greeting}</p>
            <h1 className="text-3xl font-semibold sm:text-4xl">{displayName}</h1>
            <span className="inline-flex items-center rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-brand-100 backdrop-blur-xl">
              {displayRole}
            </span>
            <p className="max-w-xl text-sm text-slate-200/80 sm:text-base">
              Akses cepat ke ringkasan penjualan, inventaris, dan performa toko hari ini.
            </p>
          </div>

          <div className="rounded-[2rem] bg-white/10 px-8 py-6 text-right shadow-xl shadow-black/20 backdrop-blur-xl">
            <p className="text-sm text-slate-200/80">{dateLabel}</p>
            <p className="mt-2 font-mono text-4xl font-semibold tabular-nums sm:text-5xl">{timeLabel}</p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total Produk"
          value={isLoading ? 'Memuat...' : formatNumber(stats.totalProducts)}
          description="Jumlah produk aktif di master data."
          icon={<ShoppingBag className="h-6 w-6" />}
          accentClass="bg-brand-500 text-white"
        />
        <StatCard
          label="Total Kategori"
          value={isLoading ? 'Memuat...' : formatNumber(stats.totalCategories)}
          description="Kategori produk yang terdaftar."
          icon={<Layers className="h-6 w-6" />}
          accentClass="bg-slate-900 text-white"
        />
        <StatCard
          label="Total Supplier"
          value={isLoading ? 'Memuat...' : formatNumber(stats.totalSuppliers)}
          description="Pemasok yang bekerja sama."
          icon={<Truck className="h-6 w-6" />}
          accentClass="bg-brand-700 text-white"
        />
        <StatCard
          label="Total Pelanggan"
          value={isLoading ? 'Memuat...' : formatNumber(stats.totalCustomers)}
          description="Pelanggan terdaftar di sistem."
          icon={<Users className="h-6 w-6" />}
          accentClass="bg-slate-700 text-white"
        />
        <StatCard
          label="Transaksi Hari Ini"
          value={isLoading ? 'Memuat...' : formatNumber(stats.salesToday)}
          description="Transaksi selesai hari ini."
          icon={<Receipt className="h-6 w-6" />}
          accentClass="bg-brand-600 text-white"
        />
      </section>

      <section className="grid gap-6 sm:grid-cols-3">
        <StatCard
          label="Pendapatan Hari Ini"
          value={isLoading ? 'Memuat...' : formatCurrency(stats.totalRevenue)}
          description="Pendapatan bersih dari transaksi hari ini."
          icon={<FiDollarSign className="h-6 w-6" />}
          accentClass="bg-brand-500 text-white"
        />
        <StatCard
          label="Produk Terjual"
          value={isLoading ? 'Memuat...' : formatNumber(stats.productsSold)}
          description="Total item produk yang terjual hari ini."
          icon={<FiPackage className="h-6 w-6" />}
          accentClass="bg-slate-900 text-white"
        />
        <StatCard
          label="Stok Hampir Habis"
          value={isLoading ? 'Memuat...' : formatNumber(stats.lowStockProducts.length)}
          description="Produk dengan stok kurang dari 5 unit."
          icon={<FiBarChart2 className="h-6 w-6" />}
          accentClass="bg-slate-700 text-white"
        />
      </section>

      {error ? (
        <div className="rounded-[2rem] border border-red-200 bg-red-50 p-6 text-red-700 shadow-sm dark:border-red-900/30 dark:bg-red-950/20 dark:text-red-200">
          {error}
        </div>
      ) : (
        <section className="grid gap-6 xl:grid-cols-3">
          <div className="xl:col-span-2">
            <SalesTrendChart points={stats.salesTrend.length ? stats.salesTrend : [{ label: 'Sen', value: 0 }, { label: 'Sel', value: 0 }, { label: 'Rab', value: 0 }, { label: 'Kam', value: 0 }, { label: 'Jum', value: 0 }, { label: 'Sab', value: 0 }, { label: 'Min', value: 0 }]} />
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
            <div className="flex items-center gap-2">
              <FiTrendingUp className="h-4 w-4 text-brand-500" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Kategori Terlaris</h2>
            </div>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Kontribusi pendapatan per kategori.</p>
            <div className="mt-4">
              <TopCategoriesChart data={stats.topCategories} />
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Produk Terlaris</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Berdasarkan jumlah unit terjual.</p>
            <div className="mt-4">
              <TopProductsChart data={stats.topProducts} />
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Pendapatan Bulanan</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">6 bulan terakhir.</p>
            <div className="mt-4">
              <MonthlyRevenueChart data={stats.monthlyRevenue} />
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-sm shadow-slate-200/50 dark:bg-slate-900 dark:shadow-slate-950/40">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Stok Hampir Habis</h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Produk yang memerlukan perhatian restock.</p>

            <div className="mt-6 space-y-4">
              {isLoading ? (
                <p className="text-sm text-slate-500 dark:text-slate-400">Memuat produk...</p>
              ) : stats.lowStockProducts.length ? (
                stats.lowStockProducts.map((product) => (
                  <div key={product.id} className="rounded-3xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="font-medium text-slate-900 dark:text-white">{product.name}</h3>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Barcode: {product.barcode ?? '-'}</p>
                      </div>
                      <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-100">
                        {product.stock} stok
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">Semua produk memiliki stok yang sehat.</p>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
