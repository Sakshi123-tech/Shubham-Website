import React from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AdminProvider, useAdmin } from './context/AdminContext'
import AdminLayout from './components/AdminLayout'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ProductsPage from './pages/ProductsPage'
import BagFormPage from './pages/BagFormPage'
import OrdersPage from './pages/OrdersPage'
import ReturnsPage from './pages/ReturnsPage'
import UsersPage from './pages/UsersPage'
import ReviewsPage from './pages/ReviewsPage'

function AdminShell() {
  const { adminUser, authChecking } = useAdmin()

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-xs uppercase tracking-[0.18em] text-[#5A5751]">
        Verifying Admin Session...
      </div>
    )
  }

  if (!adminUser) {
    return <LoginPage />
  }

  return (
    <AdminLayout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/new" element={<BagFormPage />} />
        <Route path="/products/:id/edit" element={<BagFormPage />} />
        <Route path="/orders" element={<OrdersPage />} />
        <Route path="/returns" element={<ReturnsPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/reviews" element={<ReviewsPage />} />
      </Routes>
    </AdminLayout>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AdminProvider>
        <Toaster position="top-right" richColors />
        <AdminShell />
      </AdminProvider>
    </BrowserRouter>
  )
}
