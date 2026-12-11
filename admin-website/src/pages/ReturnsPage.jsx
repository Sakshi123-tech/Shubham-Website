import React, { useEffect, useState } from 'react'
import { IndianRupee, Percent, RotateCcw, Search, Truck } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { RETURN_STATUSES } from '../data/adminData'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'

export default function ReturnsPage() {
  const { returnsData, fetchReturns, updateReturnStatus } = useAdmin()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')

  useEffect(() => {
    fetchReturns().catch(() => {})
  }, [fetchReturns])

  const { stats, returns } = returnsData

  const filtered = returns.filter((r) => {
    if (statusFilter !== 'All' && r.status !== statusFilter) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const hay = `${r.id} ${r.orderNumber} ${r.customerName} ${r.reason} ${(r.items || [])
        .map((i) => `${i.name} ${i.sku || ''}`)
        .join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">
          Reverse Logistics & Refunds
        </p>
        <h1 className="font-display text-3xl font-semibold mt-1">Returns Dashboard</h1>
      </div>

      {/* Return KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Total Returns</span>
            <RotateCcw className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">{stats.totalReturns}</p>
          <p className="text-xs text-[#6E6A63] mt-1">All recorded return requests</p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Pending Pickups</span>
            <Truck className="w-4 h-4 text-[#92400E]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">{stats.pendingPickups}</p>
          <p className="text-xs text-[#6E6A63] mt-1">Requested or approved</p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Refunded Amount</span>
            <IndianRupee className="w-4 h-4 text-[#991B1B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">
            ₹{(stats.refundedAmount || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-[#6E6A63] mt-1">Completed refunds</p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-5">
          <div className="flex items-center justify-between text-[#5A5751]">
            <span className="text-[11px] uppercase tracking-[0.14em]">Return Rate</span>
            <Percent className="w-4 h-4 text-[#3A462B]" />
          </div>
          <p className="text-2xl font-semibold mt-3 tabular-nums">{stats.returnRate}%</p>
          <p className="text-xs text-[#6E6A63] mt-1">Percentage of total orders</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex items-center gap-2 border border-[#D4CFC6] rounded-full px-4 py-2 flex-1 max-w-md bg-[#FAF8F5]">
          <Search className="w-4 h-4 text-[#5A5751]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Return ID, Order ID, SKU, customer, or reason..."
            className="text-xs outline-none w-full bg-transparent"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[175px] rounded-full">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            {RETURN_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Returns Table */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="bg-[#F3EFEA] border-b border-[#E5E0D8] text-[#5A5751] uppercase tracking-wider text-[10px]">
              <th className="py-3.5 px-4">Return ID</th>
              <th className="py-3.5 px-3">Order ID</th>
              <th className="py-3.5 px-3">Date</th>
              <th className="py-3.5 px-3">Time</th>
              <th className="py-3.5 px-3">Customer</th>
              <th className="py-3.5 px-3">SKU & Item Name</th>
              <th className="py-3.5 px-3 text-center">Item Count</th>
              <th className="py-3.5 px-3">Reason</th>
              <th className="py-3.5 px-3 text-right">Refund</th>
              <th className="py-3.5 px-3 text-right">Tax Reversed</th>
              <th className="py-3.5 px-3 text-right">COGS Recovered</th>
              <th className="py-3.5 px-4">Return Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEAE3]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={12} className="py-12 text-center text-xs text-[#6E6A63]">
                  No return requests recorded yet.
                </td>
              </tr>
            ) : (
              filtered.map((ret) => (
                <tr key={ret.id} className="hover:bg-[#FAF8F5]">
                  <td className="py-4 px-4 font-semibold text-[#141414]">{ret.id}</td>
                  <td className="py-4 px-3 font-mono text-[#3A462B]">{ret.orderNumber}</td>
                  <td className="py-4 px-3 text-[#44423D]">{ret.returnDate}</td>
                  <td className="py-4 px-3 text-[#6E6A63] tabular-nums">{ret.returnTime}</td>
                  <td className="py-4 px-3">
                    <p className="font-medium">{ret.customerName}</p>
                    <p className="text-[11px] text-[#6E6A63]">{ret.customerEmail}</p>
                  </td>
                  <td className="py-4 px-3 max-w-[220px]">
                    {(ret.items || []).map((item, idx) => (
                      <div key={idx} className="truncate">
                        <span className="font-mono text-[10px] text-[#3A462B] mr-1.5">
                          [{item.sku || 'SC-BAG'}]
                        </span>
                        <span className="font-medium">{item.name}</span>
                      </div>
                    ))}
                  </td>
                  <td className="py-4 px-3 text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F3EFEA] font-semibold tabular-nums">
                      {ret.totalItemCount || 1}
                    </span>
                  </td>
                  <td className="py-4 px-3 max-w-[200px] truncate text-[#44423D]">
                    {ret.reason}
                  </td>
                  <td className="py-4 px-3 text-right font-semibold text-[#991B1B] tabular-nums">
                    ₹{(ret.refundAmount || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-3 text-right text-[#5A5751] tabular-nums">
                    ₹{(ret.taxReversed || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-3 text-right text-[#3A462B] tabular-nums">
                    ₹{(ret.cogsRecovered || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-4">
                    <Select
                      value={ret.status}
                      onValueChange={(val) => updateReturnStatus(ret._id || ret.id, val)}
                    >
                      <SelectTrigger className="w-[130px] h-8 rounded-full text-[11px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {RETURN_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
