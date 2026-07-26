export interface SaleTrendPoint {
  label: string
  value: number
}

export interface ProductLowStock {
  id: string
  name: string
  stock: number
  barcode?: string
}

export interface TopProductPoint {
  name: string
  qty: number
}

export interface TopCategoryPoint {
  name: string
  value: number
}

export interface MonthlyRevenuePoint {
  label: string
  value: number
}

export interface DashboardStats {
  salesToday: number
  totalRevenue: number
  productsSold: number
  lowStockProducts: ProductLowStock[]
  salesTrend: SaleTrendPoint[]
  totalProducts: number
  totalCategories: number
  totalSuppliers: number
  totalCustomers: number
  topProducts: TopProductPoint[]
  topCategories: TopCategoryPoint[]
  monthlyRevenue: MonthlyRevenuePoint[]
}
