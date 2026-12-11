import React, { useState } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'sonner'
import { StoreProvider } from './context/StoreContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AuthModal from './components/AuthModal'
import HomePage from './pages/HomePage'
import KidsCollectionPage from './pages/collections/KidsCollectionPage'
import ProRainCollectionPage from './pages/collections/ProRainCollectionPage'
import BottleLockCollectionPage from './pages/collections/BottleLockCollectionPage'
import AllCollectionsPage from './pages/collections/AllCollectionsPage'
import ProductDetailPage from './pages/ProductDetailPage'
import WishlistPage from './pages/WishlistPage'
import CartPage from './pages/CartPage'
import CheckoutPage from './pages/CheckoutPage'
import OrdersPage from './pages/OrdersPage'
import OrderDetailPage from './pages/OrderDetailPage'
import AccountPage from './pages/AccountPage'
import AuthPage from './pages/AuthPage'
import PolicyPage from './pages/PolicyPage'

function AppShell() {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#141414]">
      <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <AuthModal />

      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/collections/kids-weight-shift" element={<KidsCollectionPage />} />
          <Route
            path="/collections/professional-rain-shield"
            element={<ProRainCollectionPage />}
          />
          <Route
            path="/collections/everyday-bottle-lock"
            element={<BottleLockCollectionPage />}
          />
          <Route
            path="/collections/all"
            element={
              <AllCollectionsPage searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
            }
          />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:orderId" element={<OrderDetailPage />} />
          <Route path="/account" element={<AccountPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/policy" element={<PolicyPage />} />
        </Routes>
      </div>

      <Footer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <Toaster position="top-right" richColors />
        <AppShell />
      </StoreProvider>
    </BrowserRouter>
  )
}
