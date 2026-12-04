import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, IndianRupee, Package, ShoppingCart, Users } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { CATEGORIES } from '../data/adminData'
import { resolveImageUrl } from '../lib/api'

export default function DashboardPage() {
  const { dashboard, products, orders, users, fetchDashboard } = useAdmin()

  useEffect(() => {
    fetchDashboard().catch(() => {})
  }, [fetchDashboard])

  const stats = dashboard?.stats || {
    totalRevenue: orders.reduce((sum, o) => sum + o.totalAmount, 0),
    totalOrders: orders.length,
    pendingOrders: orders.filter((o) => o.status === 'Placed').length,
    registeredUsers: users.length,
    totalProducts: products.length,
    totalStockUnits: products.reduce((sum, p) => sum + p.stock, 0),
  }

  const categoryStats =
    dashboard?.categoryStats ||
    CATEGORIES.map((cat) => {
      const catProds = products.filter((p) => p.category === cat.id)
      return {
        id: cat.id,
        label: cat.label,
        skuCount: catProds.length,
        units: catProds.reduce((s, p) => s + p.stock, 0),
      }
    })

  const recentOrders = dashboard?.recentOrders || orders.slice(0, 5)
  const lowOrOutProducts = dashboard?.lowStockProducts || products.filter((p) => p.stock <= 6)

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">Overview</p>
          <h1 className="font-display text-3xl font-semibold mt-1">
            Store Operations Dashboard
          </h1>
        </div>
        <Link
          to="/products/new"
          className="bg-[#3A462B] hover:bg-[#2D3721] text-white px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.12em] font-medium self-start transition-colors"
        >
          + Add Bag & Upload Images
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Total Revenue</span>
            <IndianRupee className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">
            ₹{stats.totalRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-[#6E6A63] mt-1">Transparent flat pricing</p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Total Orders</span>
            <ShoppingCart className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">{stats.totalOrders}</p>
          <p className="text-xs text-[#6E6A63] mt-1">
            {stats.pendingOrders} awaiting dispatch
          </p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Registered Users</span>
            <Users className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">{stats.registeredUsers}</p>
          <p className="text-xs text-[#6E6A63] mt-1">Active customer accounts</p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Bag Inventory</span>
            <Package className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">{stats.totalStockUnits} units</p>
          <p className="text-xs text-[#6E6A63] mt-1">Across {stats.totalProducts} bag SKUs</p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6">
        <h2 className="text-xs font-semibold uppercase tracking-[0.14em] mb-4">
          Inventory by Signature Category
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {categoryStats.map((cat) => (
            <div
              key={cat.id}
              className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-4"
            >
              <p className="text-xs font-semibold text-[#141414]">{cat.label}</p>
              <div className="mt-3 flex items-baseline justify-between">
                <span className="text-xl font-semibold tabular-nums">{cat.units} units</span>
                <span className="text-xs text-[#5A5751]">{cat.skuCount} SKUs</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E5E0D8] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Recent Orders</h2>
            <Link to="/orders" className="text-xs font-medium text-[#3A462B] hover:underline">
              View All Orders
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-xs text-[#6E6A63] py-6">No customer orders placed yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E0D8] text-[#5A5751] uppercase tracking-wider">
                    <th className="py-2.5 pr-3">Order</th>
                    <th className="py-2.5 pr-3">Customer</th>
                    <th className="py-2.5 pr-3">Amount</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEAE3]">
                  {recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="py-3 pr-3 font-semibold">{o.id}</td>
                      <td className="py-3 pr-3">{o.customerName}</td>
                      <td className="py-3 pr-3 tabular-nums">
                        ₹{o.totalAmount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F3EFEA] text-[10px] font-semibold">
                          {o.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#991B1B]" />
              Low & Out-of-Stock Alerts
            </h2>
            <Link to="/products" className="text-xs font-medium text-[#3A462B] hover:underline">
              Manage Stock
            </Link>
          </div>
          <div className="space-y-3">
            {lowOrOutProducts.length === 0 ? (
              <p className="text-xs text-[#6E6A63] py-4">No low-stock or out-of-stock bags.</p>
            ) : (
              lowOrOutProducts.map((p) => {
                const thumb = resolveImageUrl(
                  p.variants?.[0]?.images?.[0]?.url || '/uploads/bags/pro-rain-black.png'
                )
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between border border-[#E5E0D8] rounded-xl p-3 bg-[#FAF8F5]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={thumb}
                        alt={p.name}
                        className="w-10 h-10 object-contain bg-white border border-[#E5E0D8] rounded-lg p-1 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-medium truncate">{p.name}</p>
                        <p className="text-[11px] text-[#6E6A63]">
                          {p.variants?.length || 1} color variants
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full shrink-0 ${
                        p.stock === 0
                          ? 'bg-[#FEE2E2] text-[#991B1B]'
                          : 'bg-[#FEF3C7] text-[#92400E]'
                      }`}
                    >
                      {p.stock === 0 ? 'Sold Out' : `${p.stock} Left`}
                    </span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
