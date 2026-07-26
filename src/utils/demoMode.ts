export const DEMO_ACCOUNT_EMAIL = (import.meta.env.VITE_DEMO_ACCOUNT_EMAIL as string | undefined)?.trim() || 'admin@kasirku.com'

export const DEMO_DELETE_BLOCKED_MESSAGE = 'Aksi hapus dinonaktifkan di mode demo agar data tetap tersedia untuk pengunjung lain.'

export function isDemoAccountEmail(email?: string | null): boolean {
  if (!email) return false
  return email.trim().toLowerCase() === DEMO_ACCOUNT_EMAIL.toLowerCase()
}
