import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  BarChart3,
  IndianRupee,
  LayoutGrid,
  Package,
  RotateCcw,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAdmin } from '../context/AdminContext'
import { resolveImageUrl } from '../lib/api'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'

const DEFAULT_WIDGETS = {
  momBar: true,
  categoryPie: true,
  ordersTrend: true,
  recentActivity: true,
}

export default function DashboardPage() {
  const { dashboard, fetchDashboard } = useAdmin()
  const [selectedYear, setSelectedYear] = useState(String(new Date().getFullYear()))
  const [widgetsMenuOpen, setWidgetsMenuOpen] = useState(false)
  const [visibleWidgets, setVisibleWidgets] = useState(DEFAULT_WIDGETS)

  useEffect(() => {
    fetchDashboard(selectedYear).catch(() => {})
  }, [fetchDashboard, selectedYear])

  const stats = dashboard?.stats || {
    totalRevenue: 0,
    totalTax: 0,
    totalCogs: 0,
    totalProfit: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalReturns: 0,
    pendingReturns: 0,
    registeredUsers: 0,
    totalProducts: 0,
    totalStockUnits: 0,
  }

  const availableYears = dashboard?.availableYears || [new Date().getFullYear()]
  const monthlyData = dashboard?.monthlyData || []
  const categoryBreakdown = dashboard?.categoryBreakdown || []
  const categoryStats = dashboard?.categoryStats || []
  const recentOrders = dashboard?.recentOrders || []
  const lowOrOutProducts = dashboard?.lowStockProducts || []

  const totalCategoryRevenue = categoryBreakdown.reduce((s, c) => s + (c.revenue || 0), 0)
  const pieChartData =
    totalCategoryRevenue > 0
      ? categoryBreakdown.filter((c) => c.revenue > 0)
      : categoryBreakdown.map((c) => ({ ...c, revenue: 1, placeholder: true }))

  const toggleWidget = (key) => {
    setVisibleWidgets((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const bothTopChartsVisible = visibleWidgets.momBar && visibleWidgets.categoryPie

  return (
    <div className="space-y-6">
      {/* Header & Auto-Adjusting Widget Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">Overview</p>
          <h1 className="font-display text-3xl font-semibold mt-1">
            Store Operations Dashboard
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => setWidgetsMenuOpen((v) => !v)}
              className="border border-[#D4CFC6] bg-white hover:border-[#3A462B] px-4 py-2.5 rounded-full text-xs font-medium inline-flex items-center gap-2 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#3A462B]" />
              Customize Widgets
            </button>
            {widgetsMenuOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-white border border-[#E5E0D8] rounded-2xl shadow-lg p-3 z-30 space-y-2 text-xs">
                <p className="text-[10px] uppercase tracking-wider text-[#6E6A63] font-semibold px-1">
                  Auto-Adjusting Grid Widgets
                </p>
                {[
                  { key: 'momBar', label: 'MoM Sales Bar Chart' },
                  { key: 'categoryPie', label: 'Category Share Donut Chart' },
                  { key: 'ordersTrend', label: 'Orders vs Returns Trend' },
                  { key: 'recentActivity', label: 'Recent Orders & Stock' },
                ].map((w) => (
                  <label
                    key={w.key}
                    className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-[#FAF8F5] cursor-pointer"
                  >
                    <span>{w.label}</span>
                    <input
                      type="checkbox"
                      checked={visibleWidgets[w.key]}
                      onChange={() => toggleWidget(w.key)}
                      className="accent-[#3A462B]"
                    />
                  </label>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/products/new"
            className="bg-[#3A462B] hover:bg-[#2D3721] text-white px-5 py-2.5 rounded-full text-xs uppercase tracking-[0.12em] font-medium transition-colors"
          >
            + Add Bag
          </Link>
        </div>
      </div>

      {/* KPI Row: Revenue, Tax/COGS/Profit, Orders/Returns, Users/Stock */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Total Revenue</span>
            <IndianRupee className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">
            ₹{stats.totalRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-[#6E6A63] mt-1">
            Tax: ₹{stats.totalTax.toLocaleString('en-IN')} • COGS: ₹
            {stats.totalCogs.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Net Profit</span>
            <TrendingUp className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums text-[#3A462B]">
            ₹{stats.totalProfit.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-[#6E6A63] mt-1">
            Revenue minus GST & COGS
          </p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Orders & Returns</span>
            <ShoppingCart className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">
            {stats.totalOrders}{' '}
            <span className="text-sm font-normal text-[#6E6A63]">
              / {stats.totalReturns} returns
            </span>
          </p>
          <p className="text-[11px] text-[#6E6A63] mt-1">
            {stats.pendingOrders} pending dispatch • {stats.pendingReturns} open returns
          </p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Users & Stock</span>
            <Package className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">
            {stats.registeredUsers}{' '}
            <span className="text-sm font-normal text-[#6E6A63]">
              users • {stats.totalStockUnits} bags
            </span>
          </p>
          <p className="text-[11px] text-[#6E6A63] mt-1">Across {stats.totalProducts} SKUs</p>
        </div>
      </div>

      {/* Auto-Adjusting Charts Grid (Bar + Donut + Trend) */}
      {(visibleWidgets.momBar || visibleWidgets.categoryPie) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* MoM Sales Bar Chart (Filter Year-Wise) */}
          {visibleWidgets.momBar && (
            <div
              className={`${
                bothTopChartsVisible ? 'lg:col-span-8' : 'lg:col-span-12'
              } bg-white border border-[#E5E0D8] rounded-2xl p-6 transition-all`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-sm font-semibold text-[#141414] flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-[#3A462B]" />
                    Month-over-Month (MoM) Sales — {selectedYear}
                  </h2>
                  <p className="text-[11px] text-[#6E6A63] mt-0.5">
                    Automatic monthly Revenue, Profit, COGS & Tax breakdown
                  </p>
                </div>

                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger className="w-[120px] rounded-full">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableYears.map((yr) => (
                      <SelectItem key={yr} value={String(yr)}>
                        Year {yr}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE3" vertical={false} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5A5751' }} axisLine={false} tickLine={false} />
                    <YAxis
                      tick={{ fontSize: 11, fill: '#5A5751' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`}
                    />
                    <Tooltip
                      formatter={(val, name) => [`₹${Number(val).toLocaleString('en-IN')}`, name]}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5E0D8',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="revenue" name="Revenue" fill="#3A462B" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="profit" name="Profit" fill="#7D945D" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="cogs" name="COGS" fill="#B88B58" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="tax" name="Tax (GST)" fill="#64748B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Category Sales Donut / Pie Chart */}
          {visibleWidgets.categoryPie && (
            <div
              className={`${
                bothTopChartsVisible ? 'lg:col-span-4' : 'lg:col-span-12'
              } bg-white border border-[#E5E0D8] rounded-2xl p-6 flex flex-col justify-between transition-all`}
            >
              <div>
                <h2 className="text-sm font-semibold text-[#141414]">Category Sales Share</h2>
                <p className="text-[11px] text-[#6E6A63] mt-0.5">
                  Year {selectedYear} revenue by bag series
                </p>
              </div>

              <div className="h-56 w-full relative my-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      dataKey="revenue"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={54}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {pieChartData.map((entry, idx) => (
                        <Cell
                          key={entry.id || idx}
                          fill={entry.placeholder ? '#EAE5DC' : entry.color}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [
                        totalCategoryRevenue > 0
                          ? `₹${Number(val).toLocaleString('en-IN')}`
                          : '₹0',
                        name,
                      ]}
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#E5E0D8',
                        borderRadius: '12px',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Center Label matching Reference Screenshot */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-base font-semibold text-[#141414] tabular-nums">
                    ₹{totalCategoryRevenue.toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] uppercase tracking-wider text-[#6E6A63]">
                    Total
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-[#EFEAE3] pt-3 text-xs">
                {categoryBreakdown.map((cat) => (
                  <div key={cat.id} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[#44423D]">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      {cat.name}
                    </span>
                    <span className="font-semibold tabular-nums">
                      ₹{cat.revenue.toLocaleString('en-IN')} ({cat.units}u)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Orders vs Returns Monthly Trend + Inventory Summary */}
      {visibleWidgets.ordersTrend && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 bg-white border border-[#E5E0D8] rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-semibold text-[#141414]">
                  Monthly Orders vs Returns ({selectedYear})
                </h2>
                <p className="text-[11px] text-[#6E6A63] mt-0.5">
                  Order volume and return count across months
                </p>
              </div>
              <Link
                to="/returns"
                className="text-xs font-medium text-[#3A462B] hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Return Dashboard
              </Link>
            </div>

            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#5A5751' }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#5A5751' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E5E0D8',
                      borderRadius: '12px',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line
                    type="monotone"
                    dataKey="ordersCount"
                    name="Orders"
                    stroke="#3A462B"
                    strokeWidth={2.2}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="returnsCount"
                    name="Returns"
                    stroke="#B91C1C"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">
              Inventory by Category
            </h2>
            {categoryStats.map((cat) => (
              <div
                key={cat.id}
                className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-3.5 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-semibold text-[#141414]">{cat.label}</p>
                  <p className="text-[11px] text-[#5A5751]">{cat.skuCount} SKUs</p>
                </div>
                <span className="text-base font-semibold tabular-nums">{cat.units} units</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Orders & Low Stock */}
      {visibleWidgets.recentActivity && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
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
                      <th className="py-2.5 pr-3">Date & Time</th>
                      <th className="py-2.5 pr-3">Customer</th>
                      <th className="py-2.5 pr-3">Profit</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAE3]">
                    {recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-3 font-semibold">{o.id}</td>
                        <td className="py-3 pr-3 text-[#6E6A63]">
                          {o.orderDate} • {o.orderTime}
                        </td>
                        <td className="py-3 pr-3">{o.customerName}</td>
                        <td className="py-3 pr-3 font-semibold text-[#3A462B] tabular-nums">
                          ₹{(o.profitAmount || 0).toLocaleString('en-IN')}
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
                          <p className="text-[11px] font-mono text-[#6E6A63]">
                            {p.sku || 'No SKU'}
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
      )}
    </div>
  )
}
