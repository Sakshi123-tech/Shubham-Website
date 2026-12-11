import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Lock, Package } from 'lucide-react'
import { useStore } from '../context/StoreContext'

const STATUS_BADGE = {
  Placed: 'bg-[#EFEAE3] text-[#141414]',
  Packed: 'bg-[#E5E7EB] text-[#141414]',
  Shipped: 'bg-[#3A462B] text-white',
  Delivered: 'bg-[#DCFCE7] text-[#166534]',
  Returned: 'bg-[#FEE2E2] text-[#991B1B]',
}

export default function OrdersPage() {
  const { orders, user, fetchMyOrders } = useStore()

  useEffect(() => {
    if (user) {
      fetchMyOrders().catch(() => {})
    }
  }, [user, fetchMyOrders])

  if (!user) {
    return (
      <main className="max-w-[680px] mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#F3EFEA] border border-[#E5E0D8] flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5 text-[#3A462B]" />
        </div>
        <h1 className="font-display text-3xl font-semibold">Sign in to view your Orders</h1>
        <p className="text-xs text-[#5A5751]">
          Please sign in to inspect your order history, delivery status, and warranty certificates.
        </p>
        <Link
          to="/auth"
          state={{ from: '/orders' }}
          className="inline-block bg-[#3A462B] hover:bg-[#2D3721] text-white px-7 py-3 rounded-full text-xs uppercase tracking-[0.14em] font-medium"
        >
          Sign In / Register
        </Link>
      </main>
    )
  }

  return (
    <main className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E5E0D8] pb-5 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">
            {user.name} • {user.email}
          </p>
          <h1 className="font-display text-3xl font-semibold mt-1">Order History</h1>
        </div>
        <Link to="/collections/all" className="text-xs font-medium text-[#3A462B] hover:underline">
          Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="py-20 text-center bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl">
          <Package className="w-10 h-10 text-[#A39E96] mx-auto mb-3 stroke-[1.4]" />
          <p className="text-base font-medium">No orders placed yet.</p>
          <Link
            to="/collections/all"
            className="inline-block mt-5 bg-[#3A462B] text-white px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.14em]"
          >
            Explore Backpacks
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => (
            <div
              key={order.id}
              className="border border-[#E5E0D8] bg-white rounded-2xl overflow-hidden"
            >
              <div className="bg-[#F3EFEA] px-6 py-4 border-b border-[#E5E0D8] flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap gap-6">
                  <div>
                    <span className="text-[#6E6A63] uppercase tracking-wider block text-[10px]">
                      Order Number
                    </span>
                    <span className="font-semibold text-[#141414]">{order.id}</span>
                  </div>
                  <div>
                    <span className="text-[#6E6A63] uppercase tracking-wider block text-[10px]">
                      Purchase Date
                    </span>
                    <span className="font-medium">{order.createdAt}</span>
                  </div>
                  <div>
                    <span className="text-[#6E6A63] uppercase tracking-wider block text-[10px]">
                      Total Amount
                    </span>
                    <span className="font-semibold tabular-nums">
                      ₹{order.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#6E6A63] uppercase tracking-wider block text-[10px]">
                      Payment Status
                    </span>
                    <span className="font-medium">
                      {order.paymentStatus || 'Paid'} ({order.paymentMethod})
                    </span>
                  </div>
                </div>

                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-semibold ${
                    STATUS_BADGE[order.status] || 'bg-[#EFEAE3]'
                  }`}
                >
                  {order.status}
                </span>
              </div>

              <div className="p-6 divide-y divide-[#EFEAE3]">
                {order.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-[#F7F5F2] border border-[#E5E0D8] rounded-xl p-1.5 shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain"
                        />
                      </div>
                      <div>
                        <Link
                          to={`/product/${item.productId}`}
                          className="text-sm font-medium hover:text-[#3A462B]"
                        >
                          {item.name}
                        </Link>
                        <p className="text-xs text-[#5A5751] mt-0.5">
                          {item.colorName ? `${item.colorName} • ` : ''}Qty {item.quantity} • ₹
                          {item.price.toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/orders/${order.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3A462B] hover:underline shrink-0"
                    >
                      View Order Details
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
