import { Route, Routes } from 'react-router-dom'
import PrivateRoute from './PrivateRoute'
import MainLayout from '../layouts/MainLayout'
import Dashboard from '../pages/Dashboard'
import Products from '../pages/Products'
import Categories from '../pages/Categories'
import Supplier from '../pages/Supplier'
import Customers from '../pages/Customers'
import Cashier from '../pages/Cashier'
import History from '../pages/History'
import Profile from '../pages/Profile'
import NotFound from '../pages/NotFound'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PrivateRoute />}>
        <Route element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="products" element={<Products />} />
          <Route path="categories" element={<Categories />} />
            <Route path="supplier" element={<Supplier /> } />
            <Route path="customers" element={<Customers /> } />
          <Route path="cashier" element={<Cashier />} />
          <Route path="history" element={<History />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
