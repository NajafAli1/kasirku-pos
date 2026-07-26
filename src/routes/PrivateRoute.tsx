import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PrivateRoute() {
  const { session, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 px-4">
        <div className="rounded-3xl bg-white p-8 shadow-lg dark:bg-slate-900">
          <p className="text-lg font-medium">Memuat data pengguna...</p>
        </div>
      </div>
    )
  }

  return session ? <Outlet /> : <Navigate to="/login" replace />
}
