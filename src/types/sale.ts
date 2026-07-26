export type PaymentMethod = 'cash' | 'qris'

export interface SaleItemPayload {
  product_id: string
  quantity: number
  price: number
  discount?: number
}

export interface SalePayload {
  customer_id?: string | null
  total_amount: number
  total_items: number
  discount_amount?: number
  tax_amount?: number
  note?: string | null
  payment_method: PaymentMethod
  items: SaleItemPayload[]
}

export interface Sale {
  id: string
  customer_id?: string | null
  total_amount: number
  total_items: number
  discount_amount?: number
  tax_amount?: number
  note?: string | null
  payment_method?: PaymentMethod | null
  created_at?: string | null
}

export type SaleStatus = 'pending' | 'completed' | 'cancelled'

export interface SaleHistoryItem {
  product_name: string
  quantity: number
  price: number
}

export interface SaleHistoryRow {
  id: string
  created_at: string | null
  customer_name: string | null
  cashier_name: string | null
  subtotal: number
  discount_amount: number
  tax_amount: number
  total_amount: number
  total_items: number
  payment_method: PaymentMethod | null
  status: SaleStatus
  items: SaleHistoryItem[]
}
