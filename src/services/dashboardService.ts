import { supabase } from './supabaseClient'
import type { DashboardStats, MonthlyRevenuePoint, ProductLowStock, SaleTrendPoint, TopCategoryPoint, TopProductPoint } from '../types/dashboard'
import { getDateKeys, getShortDateLabel } from '../utils/format'

const LOW_STOCK_THRESHOLD = 5
const TREND_DAYS = 7
const MONTHLY_REVENUE_MONTHS = 6

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const startOfToday = new Date()
  startOfToday.setHours(0, 0, 0, 0)

  const startOfTrend = new Date(startOfToday)
  startOfTrend.setDate(startOfTrend.getDate() - (TREND_DAYS - 1))

  const [
    salesResponse,
    lowStockResponse,
    productsCountResponse,
    categoriesCountResponse,
    suppliersCountResponse,
    customersCountResponse,
    topProducts,
    topCategories,
    monthlyRevenue,
  ] = await Promise.all([
    supabase
      .from('sales')
      .select('total_amount, total_items, created_at, status')
      .gte('created_at', startOfTrend.toISOString())
      .eq('status', 'completed'),
    supabase
      .from('products')
      .select('id, name, stock, barcode')
      .lte('stock', LOW_STOCK_THRESHOLD)
      .order('stock', { ascending: true })
      .limit(5),
    supabase.from('products').select('id', { count: 'exact', head: true }),
    supabase.from('categories').select('id', { count: 'exact', head: true }),
    supabase.from('suppliers').select('id', { count: 'exact', head: true }),
    supabase.from('customers').select('id', { count: 'exact', head: true }),
    fetchTopProducts(5),
    fetchTopCategories(5),
    fetchMonthlyRevenue(MONTHLY_REVENUE_MONTHS),
  ])

  const trendKeys = getDateKeys(TREND_DAYS)
  const trendMap = new Map<string, number>()
  trendKeys.forEach((date) => trendMap.set(date.toISOString().slice(0, 10), 0))

  let salesToday = 0
  let totalRevenue = 0
  let productsSold = 0
  let salesTrend: SaleTrendPoint[] = []
  let lowStockProducts: ProductLowStock[] = []

  if (!salesResponse.error && Array.isArray(salesResponse.data)) {
    salesResponse.data.forEach((sale) => {
      const createdAt = sale.created_at ? new Date(sale.created_at) : null
      const amount = Number(sale.total_amount ?? 0)
      const items = Number(sale.total_items ?? 0)

      if (createdAt) {
        const saleDateKey = createdAt.toISOString().slice(0, 10)
        const trendValue = trendMap.get(saleDateKey) ?? 0
        trendMap.set(saleDateKey, trendValue + amount)

        if (createdAt >= startOfToday) {
          salesToday += 1
          totalRevenue += amount
          productsSold += items
        }
      }
    })
  }

  if (!lowStockResponse.error && Array.isArray(lowStockResponse.data)) {
    lowStockProducts = lowStockResponse.data.map((product) => ({
      id: String(product.id),
      name: product.name ?? 'Produk tidak bernama',
      stock: Number(product.stock ?? 0),
      barcode: product.barcode ?? undefined,
    }))
  }

  salesTrend = [...trendMap.entries()].map(([key, value]) => ({
    label: getShortDateLabel(new Date(key)),
    value,
  }))

  return {
    salesToday,
    totalRevenue,
    productsSold,
    lowStockProducts,
    salesTrend,
    totalProducts: productsCountResponse.count ?? 0,
    totalCategories: categoriesCountResponse.count ?? 0,
    totalSuppliers: suppliersCountResponse.count ?? 0,
    totalCustomers: customersCountResponse.count ?? 0,
    topProducts,
    topCategories,
    monthlyRevenue,
  }
}

export async function fetchTopProducts(limit: number): Promise<TopProductPoint[]> {
  const { data, error } = await supabase
    .from('sale_items')
    .select('quantity, products(name)')
    .limit(2000)

  if (error || !Array.isArray(data)) {
    return []
  }

  const qtyByName = new Map<string, number>()
  data.forEach((item) => {
    const productRelation = item.products as { name?: string } | { name?: string }[] | null
    const productName = Array.isArray(productRelation) ? productRelation[0]?.name : productRelation?.name
    if (!productName) return
    const current = qtyByName.get(productName) ?? 0
    qtyByName.set(productName, current + Number(item.quantity ?? 0))
  })

  return [...qtyByName.entries()]
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, limit)
}

export async function fetchTopCategories(limit: number): Promise<TopCategoryPoint[]> {
  const { data, error } = await supabase
    .from('sale_items')
    .select('quantity, price, products(categories(name))')
    .limit(2000)

  if (error || !Array.isArray(data)) {
    return []
  }

  const revenueByCategory = new Map<string, number>()
  data.forEach((item) => {
    const productRelation = item.products as { categories?: { name?: string } | { name?: string }[] } | { categories?: { name?: string } | { name?: string }[] }[] | null
    const productObj = Array.isArray(productRelation) ? productRelation[0] : productRelation
    const categoryRelation = productObj?.categories
    const categoryName = Array.isArray(categoryRelation) ? categoryRelation[0]?.name : categoryRelation?.name
    if (!categoryName) return
    const revenue = Number(item.quantity ?? 0) * Number(item.price ?? 0)
    revenueByCategory.set(categoryName, (revenueByCategory.get(categoryName) ?? 0) + revenue)
  })

  return [...revenueByCategory.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit)
}

export async function fetchMonthlyRevenue(months: number): Promise<MonthlyRevenuePoint[]> {
  const startDate = new Date()
  startDate.setMonth(startDate.getMonth() - (months - 1))
  startDate.setDate(1)
  startDate.setHours(0, 0, 0, 0)

  const { data, error } = await supabase
    .from('sales')
    .select('total_amount, created_at, status')
    .eq('status', 'completed')
    .gte('created_at', startDate.toISOString())

  const monthMap = new Map<string, number>()
  const monthKeys: string[] = []
  for (let i = 0; i < months; i++) {
    const date = new Date(startDate)
    date.setMonth(date.getMonth() + i)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    monthKeys.push(key)
    monthMap.set(key, 0)
  }

  if (!error && Array.isArray(data)) {
    data.forEach((sale) => {
      if (!sale.created_at) return
      const date = new Date(sale.created_at)
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
      if (monthMap.has(key)) {
        monthMap.set(key, (monthMap.get(key) ?? 0) + Number(sale.total_amount ?? 0))
      }
    })
  }

  return monthKeys.map((key) => {
    const [year, month] = key.split('-').map(Number)
    const label = new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(year, month - 1, 1))
    return { label, value: monthMap.get(key) ?? 0 }
  })
}
