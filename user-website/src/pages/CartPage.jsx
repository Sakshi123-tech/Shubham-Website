import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Heart, Lock, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function CartPage() {
  const { user, cart, cartTotal, updateCartQty, removeFromCart, clearCart, toggleWishlist } =
    useStore()
  const navigate = useNavigate()

  if (!user) {
    return (
      <main className="max-w-[680px] mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#F3EFEA] border border-[#E5E0D8] flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5 text-[#3A462B]" />
        </div>
        <h1 className="font-display text-3xl font-semibold">Sign in to view your Cart</h1>
        <p className="text-xs text-[#5A5751]">
          Please sign in to add bags to your cart, manage quantities, and proceed to checkout.
        </p>
        <Link
          to="/auth"
          state={{ from: '/cart' }}
          className="inline-block bg-[#3A462B] hover:bg-[#2D3721] text-white px-7 py-3 rounded-full text-xs uppercase tracking-[0.14em] font-medium"
        >
          Sign In / Register
        </Link>
      </main>
    )
  }

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E5E0D8] pb-5 mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">Shopping Bag</p>
          <h1 className="font-display text-3xl font-semibold mt-1">
            Your Cart ({cart.length})
          </h1>
        </div>
        <div className="flex items-center gap-4">
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs text-[#6E6A63] hover:text-[#991B1B] underline cursor-pointer"
            >
              Clear Cart
            </button>
          )}
          <Link to="/collections/all" className="text-xs font-medium text-[#3A462B] hover:underline">
            Continue Shopping
          </Link>
        </div>
      </div>

      {cart.length === 0 ? (
        <div className="py-24 text-center bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl">
          <ShoppingBag className="w-10 h-10 text-[#A39E96] mx-auto mb-3 stroke-[1.4]" />
          <p className="text-base font-medium text-[#141414]">Your shopping cart is empty.</p>
          <p className="text-xs text-[#5A5751] mt-1">
            Browse our engineered backpack collections to add your carry companion.
          </p>
          <Link
            to="/collections/all"
            className="inline-flex items-center gap-2 mt-6 bg-[#3A462B] text-white px-6 py-3 rounded-full text-xs uppercase tracking-[0.14em]"
          >
            Explore Collection
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map(({ product, variant, colorName, quantity }) => (
              <div
                key={`${product.id}-${colorName}`}
                className="bg-white border border-[#E5E0D8] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center gap-5"
              >
                <Link
                  to={`/product/${product.id}?color=${encodeURIComponent(colorName)}`}
                  className="w-24 h-28 bg-[#F7F5F2] border border-[#E5E0D8] rounded-xl p-2 shrink-0 flex items-center justify-center"
                >
                  <img
                    src={variant?.images?.[0] || '/images/pro-rain-black.png'}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                </Link>

                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    to={`/product/${product.id}?color=${encodeURIComponent(colorName)}`}
                    className="text-base font-medium text-[#141414] hover:text-[#3A462B]"
                  >
                    {product.name}
                  </Link>
                  <p className="text-xs text-[#5A5751]">
                    Color: <span className="font-medium text-[#141414]">{colorName}</span> •{' '}
                    {product.warrantyMonths}M Warranty • Extra Zip Included
                  </p>
                  <p className="text-xs text-[#6E6A63]">
                    Unit price: ₹{product.price.toLocaleString('en-IN')} • {product.stock} available
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4">
                  <div className="inline-flex items-center border border-[#D4CFC6] rounded-full bg-[#FAF8F5]">
                    <button
                      onClick={() => updateCartQty(product.id, colorName, -1)}
                      className="px-3 py-1.5 hover:text-[#3A462B] cursor-pointer"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-xs font-semibold tabular-nums">{quantity}</span>
                    <button
                      onClick={() => updateCartQty(product.id, colorName, 1)}
                      disabled={quantity >= product.stock}
                      className="px-3 py-1.5 hover:text-[#3A462B] disabled:opacity-40 cursor-pointer"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <span className="text-sm font-semibold tabular-nums min-w-[84px] text-right">
                    ₹{(product.price * quantity).toLocaleString('en-IN')}
                  </span>

                  <button
                    onClick={() => {
                      toggleWishlist(product.id, colorName)
                      removeFromCart(product.id, colorName)
                    }}
                    className="p-2 rounded-full border border-[#E5E0D8] hover:border-[#3A462B] text-[#5A5751] hover:text-[#3A462B] cursor-pointer"
                    title="Move to Wishlist"
                  >
                    <Heart className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => removeFromCart(product.id, colorName)}
                    className="p-2 rounded-full border border-[#E5E0D8] hover:border-[#991B1B] text-[#7A756D] hover:text-[#991B1B] cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl p-6 space-y-5 sticky top-24">
              <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Order Summary</h2>
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between text-[#5A5751]">
                  <span>Items Subtotal</span>
                  <span className="font-medium text-[#141414] tabular-nums">
                    ₹{cartTotal.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between text-[#5A5751]">
                  <span>Shipping</span>
                  <span className="text-[#3A462B] font-medium">Complimentary</span>
                </div>
                <div className="flex justify-between text-[#5A5751]">
                  <span>Extra Zip, Warranty & Replacement</span>
                  <span className="text-[#3A462B] font-medium">Included</span>
                </div>
                <div className="flex justify-between text-base font-semibold pt-3 border-t border-[#E5E0D8]">
                  <span>Total Payable</span>
                  <span className="tabular-nums">₹{cartTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex items-start gap-2 bg-white border border-[#E5E0D8] rounded-xl p-3 text-[11px] text-[#5A5751]">
                <ShieldCheck className="w-4 h-4 text-[#3A462B] shrink-0 mt-0.5" />
                <span>
                  Transparent Flat Pricing: Every bag is priced honestly year-round without fake
                  markdowns.
                </span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-[#3A462B] hover:bg-[#2D3721] text-white py-3.5 rounded-full text-xs uppercase tracking-[0.14em] font-medium transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
