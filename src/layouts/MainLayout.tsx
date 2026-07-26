import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { FiHome, FiShoppingCart, FiPackage, FiList, FiClock, FiUser, FiLogOut, FiMoon, FiMenu, FiSun } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const navItems = [
  { label: 'Dashboard', to: '/', icon: FiHome },
  { label: 'Kasir', to: '/cashier', icon: FiShoppingCart },
  { label: 'Produk', to: '/products', icon: FiPackage },
  { label: 'Kategori', to: '/categories', icon: FiList },
  { label: 'Supplier', to: '/supplier', icon: FiUser },
  { label: 'Pelanggan', to: '/customers', icon: FiUser },
  { label: 'Riwayat', to: '/history', icon: FiClock },
  { label: 'Profil', to: '/profile', icon: FiUser },
]

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, signOut } = useAuth()
  const { mode, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="md:flex">
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-72 transform overflow-y-auto border-r border-slate-200 bg-white px-4 py-6 shadow-xl transition-transform duration-300 dark:border-slate-800 dark:bg-slate-900 md:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}
        >
          <div className="flex items-center justify-between px-2">
            <div>
              <p className="text-xl font-semibold text-slate-900 dark:text-white">KasirKu</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">POS modern untuk minimarket</p>
            </div>
            <button
              className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-label="Tutup sidebar"
            >
              <FiMenu />
            </button>
          </div>

          <div className="mt-8 space-y-3">
            {navItems.map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-medium transition ${
                      isActive
                        ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/10'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`
                  }
                  onClick={() => setSidebarOpen(false)}
                >
                  <Icon className="h-5 w-5" />
                  {item.label}
                </NavLink>
              )
            })}
          </div>

          <div className="mt-10 rounded-3xl bg-slate-50 p-4 text-sm text-slate-600 shadow-sm dark:bg-slate-800 dark:text-slate-300">
            <p className="font-semibold text-slate-900 dark:text-white">Akun</p>
            <p className="mt-1 truncate">{user?.email ?? 'User belum teridentifikasi'}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-slate-200"
            >
              <FiLogOut /> Keluar
            </button>
          </div>
        </aside>

        <main className="min-h-screen w-full md:ml-72">
          <div className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50/90 py-4 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/90">
            <div className="flex items-center justify-between gap-4 px-6 sm:px-8">
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka sidebar"
              >
                <FiMenu />
              </button>
              <div>
                <h1 className="text-xl font-semibold text-slate-900 dark:text-white">Selamat datang</h1>
                <p className="text-sm text-slate-600 dark:text-slate-400">Akses cepat ke manajemen kasir dan laporan.</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  aria-label="Toggle theme"
                >
                  {mode === 'dark' ? <FiSun /> : <FiMoon />}
                </button>
              </div>
            </div>
          </div>

          <div className="px-6 py-6 sm:px-8">
            <div className="animate-fade-in">
              <Outlet />
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default MainLayout
