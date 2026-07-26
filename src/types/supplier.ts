export interface Supplier {
  id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  city?: string | null
  is_active?: boolean
  created_at?: string | null
  updated_at?: string | null
}
