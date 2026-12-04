import React, { useEffect, useState } from 'react'
import { Eye, Search, ShieldCheck, X } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { ORDER_STATUSES } from '../data/adminData'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'

export default function OrdersPage() {
  const { orders, fetchOrders, updateOrderStatus } = useAdmin()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    fetchOrders().catch(() => {})
  }, [fetchOrders])

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'All' && o.status !== statusFilter) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const hay = `${o.id} ${o.customerName} ${o.customerEmail} ${o.warrantyCode} ${o.items
        .map((i) => i.name)
        .join(' ')}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">Order Management</p>
        <h1 className="font-display text-3xl font-semibold mt-1">
          All Customer Orders ({orders.length})
        </h1>
      </div>

      {/* Search & Shadcn Status Filter */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex items-center gap-2 border border-[#D4CFC6] rounded-full px-4 py-2 flex-1 max-w-md bg-[#FAF8F5]">
          <Search className="w-4 h-4 text-[#5A5751]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, customer name, email, or bag..."
            className="text-xs outline-none w-full bg-transparent"
          />
        </div>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[175px] rounded-full">
            <SelectValue placeholder="All Statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="All">All Statuses</SelectItem>
            {ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#F3EFEA] border-b border-[#E5E0D8] text-[#5A5751] uppercase tracking-wider">
              <th className="py-3.5 px-5">Order ID & Date</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Items Ordered</th>
              <th className="py-3.5 px-4">Total</th>
              <th className="py-3.5 px-4">Warranty Code</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEAE3]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-xs text-[#6E6A63]">
                  No orders placed yet.
                </td>
              </tr>
            ) : (
              filtered.map((order) => (
              <tr key={order.id} className="hover:bg-[#FAF8F5]">
                <td className="py-4 px-5">
                  <p className="font-semibold text-[#141414]">{order.id}</p>
                  <p className="text-[11px] text-[#6E6A63]">{order.createdAt}</p>
                </td>
                <td className="py-4 px-4">
                  <p className="font-medium text-[#141414]">{order.customerName}</p>
                  <p className="text-[11px] text-[#6E6A63]">{order.customerEmail}</p>
                </td>
                <td className="py-4 px-4 max-w-xs">
                  {order.items.map((item, idx) => (
                    <p key={idx} className="truncate text-[#44423D]">
                      {item.quantity}× {item.name}
                    </p>
                  ))}
                </td>
                <td className="py-4 px-4 font-semibold tabular-nums">
                  ₹{order.totalAmount.toLocaleString('en-IN')}
                </td>
                <td className="py-4 px-4 font-mono text-[11px] text-[#3A462B]">
                  {order.warrantyCode}
                </td>
                <td className="py-4 px-4">
                  <Select
                    value={order.status}
                    onValueChange={(val) => updateOrderStatus(order._id || order.id, val)}
                  >
                    <SelectTrigger className="w-[130px] h-8 rounded-full text-[11px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ORDER_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </td>
                <td className="py-4 px-5 text-right">
                  <button
                    onClick={() => setSelectedOrder(order)}
                    className="border border-[#D4CFC6] bg-white px-3 py-1.5 rounded-full hover:border-[#3A462B] hover:text-[#3A462B] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Inspect
                  </button>
                </td>
              </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Order Detail Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelectedOrder(null)} />
          <aside className="relative w-full max-w-md bg-[#FAF8F5] h-full p-6 overflow-y-auto shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-[#5A5751]">Order Record</p>
                <h2 className="font-display text-2xl font-semibold">{selectedOrder.id}</h2>
              </div>
              <button
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 hover:bg-[#EFEAE3] rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs bg-white border border-[#E5E0D8] rounded-2xl p-4">
              <p>
                <span className="text-[#5A5751]">Customer:</span>{' '}
                <strong>{selectedOrder.customerName}</strong> ({selectedOrder.customerEmail})
              </p>
              <p>
                <span className="text-[#5A5751]">Payment:</span> {selectedOrder.paymentMethod}
              </p>
              <p>
                <span className="text-[#5A5751]">Address:</span> {selectedOrder.shippingAddress}
              </p>
              <p className="inline-flex items-center gap-1.5 bg-[#F3EFEA] px-2.5 py-1 rounded-full border border-[#E5E0D8]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#3A462B]" />
                Warranty ID: <span className="font-mono">{selectedOrder.warrantyCode}</span>
              </p>
            </div>

            <div className="bg-white border border-[#E5E0D8] rounded-2xl p-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider">Items</h3>
              {selectedOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between text-xs border-b border-[#EFEAE3] pb-2"
                >
                  <span>
                    {item.quantity}× {item.name}
                  </span>
                  <span className="font-semibold tabular-nums">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
              <div className="flex justify-between text-sm font-semibold pt-2">
                <span>Total</span>
                <span className="tabular-nums">
                  ₹{selectedOrder.totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
