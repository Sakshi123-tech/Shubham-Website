import React, { useEffect, useState } from 'react'
import { Eye, FileText, Search, ShieldCheck, X } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'
import { ORDER_STATUSES, PAYMENT_STATUSES } from '../data/adminData'
import InvoiceModal from '../components/InvoiceModal'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'

export default function OrdersPage() {
  const { orders, fetchOrders, updateOrderStatus, updateOrderPaymentStatus } = useAdmin()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [invoiceOrder, setInvoiceOrder] = useState(null)

  useEffect(() => {
    fetchOrders().catch(() => {})
  }, [fetchOrders])

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'All' && o.status !== statusFilter) return false
    if (search.trim()) {
      const q = search.toLowerCase()
      const hay = `${o.id} ${o.customerName} ${o.customerEmail} ${o.warrantyCode} ${o.paymentMethod} ${o.items
        .map((i) => `${i.name} ${i.sku || ''}`)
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

      {/* Search & Status Filter */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-4 flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex items-center gap-2 border border-[#D4CFC6] rounded-full px-4 py-2 flex-1 max-w-md bg-[#FAF8F5]">
          <Search className="w-4 h-4 text-[#5A5751]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Order ID, SKU, customer, payment, or bag..."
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

      {/* Orders Table with Separate Date, Time, Payment, SKU, Item Count, Tax, COGS, Profit */}
      <div className="bg-white border border-[#E5E0D8] rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs whitespace-nowrap">
          <thead>
            <tr className="bg-[#F3EFEA] border-b border-[#E5E0D8] text-[#5A5751] uppercase tracking-wider text-[10px]">
              <th className="py-3.5 px-4">Order ID</th>
              <th className="py-3.5 px-3">Date</th>
              <th className="py-3.5 px-3">Time</th>
              <th className="py-3.5 px-3">Customer</th>
              <th className="py-3.5 px-3">SKU / Product ID & Name</th>
              <th className="py-3.5 px-3 text-center">Item Count</th>
              <th className="py-3.5 px-3">Payment Method</th>
              <th className="py-3.5 px-3">Payment Status</th>
              <th className="py-3.5 px-3 text-right">Total</th>
              <th className="py-3.5 px-3 text-right">Tax (GST)</th>
              <th className="py-3.5 px-3 text-right">COGS</th>
              <th className="py-3.5 px-3 text-right">Profit</th>
              <th className="py-3.5 px-3">Order Status</th>
              <th className="py-3.5 px-4 text-right">Invoice & View</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEAE3]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={14} className="py-12 text-center text-xs text-[#6E6A63]">
                  No orders placed yet.
                </td>
              </tr>
            ) : (
              filtered.map((order) => (
                <tr key={order.id} className="hover:bg-[#FAF8F5]">
                  {/* Order ID */}
                  <td className="py-4 px-4">
                    <p className="font-semibold text-[#141414]">{order.id}</p>
                    <p className="text-[10px] font-mono text-[#3A462B]">{order.warrantyCode}</p>
                  </td>

                  {/* Separate Date Column */}
                  <td className="py-4 px-3 text-[#44423D]">{order.orderDate}</td>

                  {/* Separate Time Column */}
                  <td className="py-4 px-3 text-[#6E6A63] tabular-nums">{order.orderTime}</td>

                  {/* Customer */}
                  <td className="py-4 px-3">
                    <p className="font-medium text-[#141414]">{order.customerName}</p>
                    <p className="text-[11px] text-[#6E6A63]">{order.customerEmail}</p>
                  </td>

                  {/* SKU / Product ID & Name */}
                  <td className="py-4 px-3 max-w-[240px]">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="truncate">
                        <span className="font-mono text-[10px] text-[#3A462B] mr-1.5">
                          [{item.sku || 'SC-BAG'}]
                        </span>
                        <span className="text-[#141414] font-medium">{item.name}</span>
                      </div>
                    ))}
                  </td>

                  {/* Separate Item Count Column */}
                  <td className="py-4 px-3 text-center">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#F3EFEA] font-semibold text-[#141414] tabular-nums">
                      {order.totalItemCount || order.items.reduce((s, i) => s + i.quantity, 0)}
                    </span>
                  </td>

                  {/* Payment Method Column */}
                  <td className="py-4 px-3 text-[#44423D]">{order.paymentMethod}</td>

                  {/* Payment Status Column */}
                  <td className="py-4 px-3">
                    <Select
                      value={order.paymentStatus || 'Paid'}
                      onValueChange={(val) =>
                        updateOrderPaymentStatus(order._id || order.id, val)
                      }
                    >
                      <SelectTrigger className="w-[130px] h-8 rounded-full text-[11px]">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PAYMENT_STATUSES.map((ps) => (
                          <SelectItem key={ps} value={ps}>
                            {ps}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </td>

                  {/* Total */}
                  <td className="py-4 px-3 text-right font-semibold tabular-nums">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </td>

                  {/* Tax Column */}
                  <td className="py-4 px-3 text-right text-[#5A5751] tabular-nums">
                    ₹{(order.taxAmount || 0).toLocaleString('en-IN')}
                  </td>

                  {/* COGS Column */}
                  <td className="py-4 px-3 text-right text-[#8B6239] tabular-nums">
                    ₹{(order.cogsAmount || 0).toLocaleString('en-IN')}
                  </td>

                  {/* Profit Column */}
                  <td className="py-4 px-3 text-right font-semibold text-[#3A462B] tabular-nums">
                    ₹{(order.profitAmount || 0).toLocaleString('en-IN')}
                  </td>

                  {/* Order Status */}
                  <td className="py-4 px-3">
                    <Select
                      value={order.status}
                      onValueChange={(val) => updateOrderStatus(order._id || order.id, val)}
                    >
                      <SelectTrigger className="w-[120px] h-8 rounded-full text-[11px]">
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

                  {/* Invoice & Inspect */}
                  <td className="py-4 px-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setInvoiceOrder(order)}
                        className="border border-[#3A462B] text-[#3A462B] bg-white px-2.5 py-1.5 rounded-full hover:bg-[#3A462B] hover:text-white inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Invoice
                      </button>
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="border border-[#D4CFC6] bg-white px-2.5 py-1.5 rounded-full hover:border-[#3A462B] hover:text-[#3A462B] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Inspect
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Printable Shubham Carry Invoice Modal */}
      <InvoiceModal order={invoiceOrder} onClose={() => setInvoiceOrder(null)} />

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
                <span className="text-[#5A5751]">Date & Time:</span> {selectedOrder.orderDate} at{' '}
                {selectedOrder.orderTime}
              </p>
              <p>
                <span className="text-[#5A5751]">Customer:</span>{' '}
                <strong>{selectedOrder.customerName}</strong> ({selectedOrder.customerEmail})
              </p>
              <p>
                <span className="text-[#5A5751]">Payment:</span> {selectedOrder.paymentMethod} •{' '}
                <strong>{selectedOrder.paymentStatus}</strong>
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
              <h3 className="text-xs font-semibold uppercase tracking-wider">
                Items ({selectedOrder.totalItemCount})
              </h3>
              {selectedOrder.items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex justify-between text-xs border-b border-[#EFEAE3] pb-2"
                >
                  <div>
                    <p className="font-medium">
                      {item.quantity}× {item.name}
                    </p>
                    <p className="text-[10px] font-mono text-[#5A5751]">SKU: {item.sku}</p>
                  </div>
                  <span className="font-semibold tabular-nums">
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
              <div className="space-y-1 pt-2 text-xs">
                <div className="flex justify-between text-[#5A5751]">
                  <span>Tax (GST)</span>
                  <span>₹{(selectedOrder.taxAmount || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#8B6239]">
                  <span>COGS</span>
                  <span>₹{(selectedOrder.cogsAmount || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#3A462B] font-semibold">
                  <span>Net Profit</span>
                  <span>₹{(selectedOrder.profitAmount || 0).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-semibold pt-2 border-t border-[#E5E0D8]">
                  <span>Total</span>
                  <span className="tabular-nums">
                    ₹{selectedOrder.totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
