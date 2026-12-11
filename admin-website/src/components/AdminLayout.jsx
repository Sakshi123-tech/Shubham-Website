import React, { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RotateCcw,
  ShoppingCart,
  Star,
  Users,
  X,
} from 'lucide-react'
import { useAdmin } from '../context/AdminContext'

const NAV_ITEMS = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/products', label: 'Bags & Colors', icon: Package },
  { to: '/orders', label: 'All Orders', icon: ShoppingCart },
  { to: '/returns', label: 'Returns', icon: RotateCcw },
  { to: '/users', label: 'Users List', icon: Users },
  { to: '/reviews', label: 'Ratings & Feedback', icon: Star },
]

export default function AdminLayout({ children }) {
  const { adminUser, setAdminUser, dashboard, products, orders } = useAdmin()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const outOfStockCount =
    dashboard?.stats?.outOfStockCount ?? products.filter((p) => p.stock === 0).length
  const pendingOrdersCount =
    dashboard?.stats?.pendingOrders ?? orders.filter((o) => o.status === 'Placed').length
  const pendingReturnsCount = dashboard?.stats?.pendingReturns ?? 0

  const SidebarContent = () => (
    <div className="flex flex-col h-full justify-between bg-[#1C211B] text-[#FAF8F5] w-64 p-5">
      <div>
        <div className="pb-6 border-b border-white/10 flex items-center gap-2.5">
          <svg
            viewBox="0 0 36 28"
            className="w-7 h-5 text-white shrink-0"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M2 25L12.5 5L20 19L24.5 11.5L34 25H2Z"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </svg>
          <div>
            <p className="text-sm font-bold tracking-[0.18em] uppercase leading-none">
              SHUBHAM CARRY
            </p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/55 mt-1">
              Admin Portal
            </p>
          </div>
        </div>

        <nav className="mt-6 space-y-1.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FAF8F5] text-[#141414]'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <span className="flex items-center gap-3">
                <Icon className="w-4 h-4 stroke-[1.7]" />
                {label}
              </span>
              {to === '/products' && outOfStockCount > 0 && (
                <span className="bg-[#991B1B] text-white text-[10px] px-2 py-0.5 rounded-full font-semibold">
                  {outOfStockCount}
                </span>
              )}
              {to === '/orders' && pendingOrdersCount > 0 && (
                <span className="bg-[#3A462B] text-white text-[10px] px-2 py-0.5 rounded-full font-semibold">
                  {pendingOrdersCount}
                </span>
              )}
              {to === '/returns' && pendingReturnsCount > 0 && (
                <span className="bg-[#92400E] text-white text-[10px] px-2 py-0.5 rounded-full font-semibold">
                  {pendingReturnsCount}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/10 pt-4 space-y-3">
        <div className="text-xs px-1">
          <p className="font-medium text-white">{adminUser?.name}</p>
          <p className="text-white/55 text-[11px] truncate">{adminUser?.email}</p>
        </div>
        <button
          onClick={() => setAdminUser(null)}
          className="w-full flex items-center justify-center gap-2 border border-white/20 rounded-full py-2 text-xs hover:bg-white hover:text-[#141414] transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex bg-[#FAF8F5]">
      <aside className="hidden lg:block shrink-0">
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 h-full">
            <SidebarContent />
            <button
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E5E0D8] h-16 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 hover:bg-[#EFEAE3] rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-xs uppercase tracking-[0.16em] text-[#5A5751]">
              Shubham Carry Operations
            </span>
          </div>

          <span className="text-[11px] font-medium text-[#3A462B] bg-[#EEF2EB] px-3 py-1 rounded-full">
            Transparent Flat Pricing Active
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-[1400px] w-full mx-auto">{children}</main>
      </div>
    </div>
  )
}
