import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useStore } from '../context/StoreContext'

export default function CheckoutPage() {
  const { cart, cartTotal, user, addresses, placeOrder } = useStore()
  const navigate = useNavigate()

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0]
  const [fullName, setFullName] = useState(user?.name || defaultAddr?.fullName || '')
  const [phone, setPhone] = useState(user?.phone || defaultAddr?.phone || '')
  const [address, setAddress] = useState(defaultAddr?.street || '')
  const [city, setCity] = useState(defaultAddr?.city || '')
  const [pincode, setPincode] = useState(defaultAddr?.pincode || '')
  const [paymentMethod, setPaymentMethod] = useState('UPI')
  const [confirmedOrder, setConfirmedOrder] = useState(null)

  const [submitting, setSubmitting] = useState(false)

  const handleSelectSaved = (addr) => {
    setFullName(addr.fullName)
    setPhone(addr.phone)
    setAddress(addr.street)
    setCity(addr.city)
    setPincode(addr.pincode)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const created = await placeOrder({
        shippingAddress: `${address}, ${city} ${pincode}`,
        paymentMethod,
      })
      if (created) setConfirmedOrder(created)
    } catch (err) {
      toast.error(err.message || 'Failed to place order')
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmedOrder) {
    return (
      <main className="max-w-[760px] mx-auto px-4 sm:px-8 py-16 text-center">
        <CheckCircle2 className="w-12 h-12 mx-auto text-[#3A462B] stroke-[1.5]" />
        <p className="text-xs uppercase tracking-[0.2em] text-[#5A5751] mt-4">Order Confirmed</p>
        <h1 className="font-display text-3xl font-semibold mt-1">
          Thank you, {fullName || 'Customer'}
        </h1>
        <p className="text-sm text-[#5A5751] mt-2">
          Order <strong>{confirmedOrder.id}</strong> is confirmed with automatic warranty registration.
        </p>

        <div className="mt-8 bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl p-6 text-left space-y-3 text-xs">
          <div className="flex justify-between">
            <span className="text-[#5A5751] uppercase tracking-wider">Order Number</span>
            <span className="font-semibold">{confirmedOrder.id}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5A5751] uppercase tracking-wider">Warranty Code</span>
            <span className="font-mono font-semibold text-[#3A462B]">
              {confirmedOrder.warrantyCode}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5A5751] uppercase tracking-wider">
              Total ({confirmedOrder.paymentMethod})
            </span>
            <span className="font-semibold tabular-nums">
              ₹{confirmedOrder.totalAmount.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#5A5751] uppercase tracking-wider">Delivery Address</span>
            <span className="font-medium text-right max-w-xs">{confirmedOrder.shippingAddress}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <button
            onClick={() => navigate(`/orders/${confirmedOrder.id}`)}
            className="bg-[#3A462B] hover:bg-[#2D3721] text-white px-7 py-3 rounded-full text-xs uppercase tracking-[0.14em] font-medium cursor-pointer"
          >
            View Order Details
          </button>
          <Link
            to="/collections/all"
            className="border border-[#3A462B] text-[#3A462B] px-7 py-3 rounded-full text-xs uppercase tracking-[0.14em] font-medium"
          >
            Continue Shopping
          </Link>
        </div>
      </main>
    )
  }

  if (cart.length === 0) {
    return (
      <main className="max-w-[800px] mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-semibold">Your cart is empty</h1>
        <p className="text-xs text-[#5A5751] mt-2">Add backpacks to your cart before checking out.</p>
        <Link
          to="/collections/all"
          className="inline-block mt-6 bg-[#3A462B] text-white px-6 py-3 rounded-full text-xs uppercase tracking-[0.14em]"
        >
          Browse Collection
        </Link>
      </main>
    )
  }

  return (
    <main className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E5E0D8] pb-5 mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">Checkout</p>
          <h1 className="font-display text-3xl font-semibold mt-1">
            Shipping & Payment
          </h1>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-[#5A5751]">
          <Lock className="w-3.5 h-3.5 text-[#3A462B]" />
          Transparent Flat Pricing
        </span>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 space-y-8">
          {addresses.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">
                Saved Addresses
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((addr) => (
                  <button
                    key={addr._id || addr.id}
                    type="button"
                    onClick={() => handleSelectSaved(addr)}
                    className="text-left p-3.5 bg-white border border-[#E5E0D8] hover:border-[#3A462B] rounded-xl text-xs cursor-pointer"
                  >
                    <p className="font-semibold text-[#141414]">{addr.label} • {addr.fullName}</p>
                    <p className="text-[#5A5751] mt-1">
                      {addr.street}, {addr.city} {addr.pincode}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-4 bg-white border border-[#E5E0D8] rounded-2xl p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">
              1. Customer & Delivery Address
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#5A5751] mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter full name"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs text-[#5A5751] mb-1">Street Address</label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="House/Flat no., Building, Street"
                className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#5A5751] mb-1">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter city"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
                />
              </div>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="e.g. 560038"
                  className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 bg-white border border-[#E5E0D8] rounded-2xl p-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">2. Payment Method</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {['UPI', 'Card', 'Cash on Delivery'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`py-3 px-4 rounded-full border text-xs uppercase tracking-[0.1em] font-medium cursor-pointer transition-colors ${
                    paymentMethod === method
                      ? 'border-[#3A462B] bg-[#3A462B] text-white'
                      : 'border-[#D4CFC6] bg-white text-[#141414]'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl p-6 space-y-5 sticky top-28">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Order Summary</h2>

            <div className="divide-y divide-[#E5E0D8]">
              {cart.map(({ product, variant, colorName, quantity }) => (
                <div key={`${product.id}-${colorName}`} className="py-3 flex items-center gap-3">
                  <div className="w-14 h-14 bg-white border border-[#E5E0D8] rounded-lg p-1 shrink-0">
                    <img
                      src={variant?.images?.[0]}
                      alt={product.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{product.name}</p>
                    <p className="text-[11px] text-[#5A5751]">
                      {colorName} • Qty {quantity}
                    </p>
                  </div>
                  <span className="text-xs font-semibold tabular-nums">
                    ₹{(product.price * quantity).toLocaleString('en-IN')}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#E5E0D8] pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#5A5751]">
                <span>Shipping</span>
                <span className="text-[#3A462B] font-medium">Included</span>
              </div>
              <div className="flex justify-between text-[#5A5751]">
                <span>Extra Zip + Warranty + 15D Replacement</span>
                <span className="text-[#3A462B] font-medium">Included</span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#E5E0D8]">
                <span>Total Payable</span>
                <span className="tabular-nums">₹{cartTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-[#5A5751] bg-white p-3 rounded-xl border border-[#E5E0D8]">
              <ShieldCheck className="w-4 h-4 shrink-0 text-[#3A462B]" />
              <span>Official Warranty Code is automatically issued with every order.</span>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#3A462B] hover:bg-[#2D3721] disabled:opacity-60 text-white py-3.5 rounded-full text-xs uppercase tracking-[0.14em] font-medium cursor-pointer transition-colors"
            >
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </form>
    </main>
  )
}
