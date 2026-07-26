import { Route, Routes } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import Login from './pages/Login'

function App() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-300">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/*" element={<AppRoutes />} />
      </Routes>
    </div>
  )
}

export default App
