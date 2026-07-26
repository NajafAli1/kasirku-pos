export type CustomerStatus = 'active' | 'inactive'

export interface Customer {
  id: string
  name: string
  phone: string | null
  email: string | null
  address: string | null
  member_since?: string | null
  status?: CustomerStatus
  created_at?: string | null
  updated_at?: string | null
}
