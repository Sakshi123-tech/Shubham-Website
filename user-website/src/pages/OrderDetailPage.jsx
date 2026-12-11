import React, { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, RotateCcw, Star } from 'lucide-react'
import { toast } from 'sonner'
import { useStore } from '../context/StoreContext'

const TIMELINE_STEPS = ['Placed', 'Packed', 'Shipped', 'Delivered']

export default function OrderDetailPage() {
  const { orderId } = useParams()
  const { orders, user, fetchMyOrders, requestOrderReturn } = useStore()

  useEffect(() => {
    if (user && orders.length === 0) {
      fetchMyOrders().catch(() => {})
    }
  }, [user, orders.length, fetchMyOrders])

  if (!user) {
    return (
      <main className="max-w-[680px] mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-base font-medium">Please sign in to view order details.</p>
        <Link
          to="/auth"
          className="inline-block bg-[#3A462B] text-white px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.14em]"
        >
          Sign In
        </Link>
      </main>
    )
  }

  const order = orders.find((o) => o.id === orderId)

  if (!order) {
    return (
      <main className="max-w-[900px] mx-auto px-4 py-20 text-center">
        <p className="text-base font-medium">Order not found.</p>
        <Link to="/orders" className="inline-block mt-4 underline text-xs text-[#3A462B]">
          Back to Orders
        </Link>
      </main>
    )
  }

  const currentIdx = TIMELINE_STEPS.indexOf(order.status)

  return (
    <main className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/orders"
        className="inline-flex items-center gap-2 text-xs font-medium text-[#5A5751] hover:text-[#141414]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Order History
      </Link>

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E5E0D8] pb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">
            Order Details • Placed {order.createdAt}
          </p>
          <h1 className="font-display text-3xl font-semibold mt-1">Order {order.id}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-mono bg-[#F3EFEA] border border-[#E5E0D8] px-3.5 py-1.5 rounded-full">
            Warranty Code: {order.warrantyCode}
          </span>
          {order.status === 'Delivered' && (
            <button
              type="button"
              onClick={async () => {
                try {
                  await requestOrderReturn(order.id, 'Customer initiated return')
                } catch (err) {
                  toast.error(err.message || 'Could not request return')
                }
              }}
              className="inline-flex items-center gap-1.5 border border-[#D4CFC6] bg-white hover:border-[#991B1B] hover:text-[#991B1B] px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Return Order
            </button>
          )}
        </div>
      </div>

      {/* Order Status Timeline */}
      <section className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">
            Order Status Timeline
          </h2>
          <span className="text-xs font-semibold text-[#3A462B]">{order.status}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {TIMELINE_STEPS.map((step, idx) => {
            const completed = currentIdx >= idx
            return (
              <div
                key={step}
                className={`p-4 rounded-xl border ${
                  completed
                    ? 'bg-white border-[#3A462B]'
                    : 'bg-white/50 border-[#E5E0D8] opacity-60'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className={`w-4 h-4 ${completed ? 'text-[#3A462B]' : 'text-[#A39E96]'}`}
                  />
                  <span className="text-xs font-semibold">{step}</span>
                </div>
                <p className="text-[11px] text-[#5A5751] mt-1">
                  {completed ? 'Completed' : 'Pending'}
                </p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Order & Delivery Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-2 text-xs">
          <h3 className="font-semibold uppercase tracking-[0.14em] mb-3">Order Information</h3>
          <div className="flex justify-between">
            <span className="text-[#5A5751]">Warranty Certificate</span>
            <span className="font-mono font-semibold text-[#3A462B]">{order.warrantyCode}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5A5751]">Payment Method</span>
            <span>{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5A5751]">Payment Status</span>
            <span className="font-medium">{order.paymentStatus || 'Paid'}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-[#EFEAE3] text-sm font-semibold">
            <span>Total Paid</span>
            <span className="tabular-nums">₹{order.totalAmount.toLocaleString('en-IN')}</span>
          </div>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-2 text-xs">
          <h3 className="font-semibold uppercase tracking-[0.14em] mb-3">Delivery Information</h3>
          <p className="text-sm font-medium text-[#141414]">Shipping Address</p>
          <p className="text-[#5A5751] leading-relaxed">{order.shippingAddress}</p>
        </div>
      </div>

      {/* Ordered Products */}
      <section className="bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-[0.14em]">Ordered Products</h3>
        <div className="divide-y divide-[#EFEAE3]">
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="py-4 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-[#F7F5F2] border border-[#E5E0D8] rounded-xl p-1.5">
                  <img src={item.image} alt={item.name} className="w-full h-full object-contain" />
                </div>
                <div>
                  <Link
                    to={`/product/${item.productId}`}
                    className="text-sm font-medium hover:text-[#3A462B]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-[#5A5751] mt-0.5">
                    {item.colorName ? `${item.colorName} • ` : ''}Qty {item.quantity} •{' '}
                    {item.warrantyMonths}M Warranty • {item.replacementDays}D Replacement
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold tabular-nums">
                  ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                </span>
                {order.status === 'Delivered' && (
                  <Link
                    to={`/product/${item.productId}`}
                    className="inline-flex items-center gap-1 border border-[#E5E0D8] hover:border-[#3A462B] px-3 py-1.5 rounded-full text-xs"
                  >
                    <Star className="w-3.5 h-3.5" />
                    Write Review
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}
