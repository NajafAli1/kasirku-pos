export interface Product {
  id: string
  name: string
  barcode: string | null
  cost_price: number
  sell_price: number
  stock: number
  category_id: string | null
  category_name?: string | null
  image_url?: string | null
  description?: string | null
  created_at?: string | null
  updated_at?: string | null
}
export interface ProductPayload {
  id?: string
  name: string
  barcode: string
  cost_price: number
  sell_price: number
  stock: number
  category_id: string | null
  image_url: string | null
  description: string | null
}
