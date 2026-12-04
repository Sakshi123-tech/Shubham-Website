import React from 'react'
import { Link } from 'react-router-dom'
import { Heart, Lock, ShoppingBag, Trash2 } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function WishlistPage() {
  const { user, products, wishlist, toggleWishlist, addToCart } = useStore()

  if (!user) {
    return (
      <main className="max-w-[680px] mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-[#F3EFEA] border border-[#E5E0D8] flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5 text-[#3A462B]" />
        </div>
        <h1 className="font-display text-3xl font-semibold">Sign in to view your Wishlist</h1>
        <p className="text-xs text-[#5A5751]">
          Please sign in to save your favorite backpacks and access them across sessions.
        </p>
        <Link
          to="/auth"
          state={{ from: '/wishlist' }}
          className="inline-block bg-[#3A462B] hover:bg-[#2D3721] text-white px-7 py-3 rounded-full text-xs uppercase tracking-[0.14em] font-medium"
        >
          Sign In / Register
        </Link>
      </main>
    )
  }

  const savedEntries = wishlist
    .map((entry) => {
      const product = products.find((p) => p.id === entry.productId)
      if (!product) return null
      const variant =
        product.variants.find((v) => v.colorName === entry.colorName) || product.variants[0]
      return { product, variant, colorName: variant.colorName }
    })
    .filter(Boolean)

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="border-b border-[#E5E0D8] pb-5 mb-8 flex items-center justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">Saved Collection</p>
          <h1 className="font-display text-3xl font-semibold mt-1">
            Your Wishlist ({savedEntries.length})
          </h1>
        </div>
        <Link to="/collections/all" className="text-xs font-medium text-[#3A462B] hover:underline">
          Continue Shopping
        </Link>
      </div>

      {savedEntries.length === 0 ? (
        <div className="py-24 text-center bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl">
          <Heart className="w-10 h-10 text-[#A39E96] mx-auto mb-3 stroke-[1.4]" />
          <p className="text-base font-medium">Your wishlist is empty.</p>
          <p className="text-xs text-[#5A5751] mt-1">
            Tap the heart icon on any backpack to save it here.
          </p>
          <Link
            to="/collections/all"
            className="inline-block mt-6 bg-[#3A462B] text-white px-6 py-3 rounded-full text-xs uppercase tracking-[0.14em]"
          >
            Browse Backpacks
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {savedEntries.map(({ product, variant, colorName }) => {
            const isSoldOut = product.stock === 0
            return (
              <div
                key={product.id}
                className="bg-white border border-[#E5E0D8] rounded-2xl overflow-hidden flex flex-col"
              >
                <Link
                  to={`/product/${product.id}?color=${encodeURIComponent(colorName)}`}
                  className="bg-[#F7F5F2] aspect-[4/3.8] p-6 relative flex items-center justify-center"
                >
                  <img
                    src={variant?.images?.[0]}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                  {isSoldOut && (
                    <span className="absolute top-3 left-3 bg-white border border-[#141414] px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider">
                      Sold Out
                    </span>
                  )}
                </Link>

                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] text-[#6E6A63]">{colorName}</p>
                    <Link
                      to={`/product/${product.id}?color=${encodeURIComponent(colorName)}`}
                      className="text-sm font-medium text-[#141414] hover:text-[#3A462B] mt-0.5 block"
                    >
                      {product.name}
                    </Link>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-sm font-semibold tabular-nums">
                        ₹{product.price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] text-[#5A5751]">
                        {isSoldOut ? 'Out of stock' : `${product.stock} in stock`}
                      </span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => addToCart(product.id, 1, colorName)}
                      disabled={isSoldOut}
                      className="flex-1 bg-[#3A462B] hover:bg-[#2D3721] text-white py-2.5 rounded-full text-xs uppercase tracking-[0.1em] font-medium flex items-center justify-center gap-1.5 disabled:bg-[#CFCAC2] cursor-pointer"
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      {isSoldOut ? 'Sold Out' : 'Add to Cart'}
                    </button>
                    <button
                      onClick={() => toggleWishlist(product.id, colorName)}
                      className="px-3 rounded-full border border-[#E5E0D8] hover:border-[#991B1B] hover:text-[#991B1B] cursor-pointer"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </main>
  )
}
