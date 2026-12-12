import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Heart,
  Lock,
  Minus,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sliders,
  Star,
  Wrench,
} from 'lucide-react'
import { toast } from 'sonner'
import { CATEGORIES } from '../data/catalog'
import { useStore } from '../context/StoreContext'
import { apiFetch } from '../lib/api'

export default function ProductDetailPage() {
  const { id } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const location = useLocation()
  const {
    user,
    cart,
    products,
    isProductWishlisted,
    toggleWishlist,
    addToCart,
    getProductReviews,
    getProductRatingStats,
    addReview,
  } = useStore()

  const product = products.find((p) => p.id === id || p.slug === id)
  const [selectedColorIdx, setSelectedColorIdx] = useState(0)
  const [activeImage, setActiveImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [ratingInput, setRatingInput] = useState(5)
  const [commentInput, setCommentInput] = useState('')
  const [canReview, setCanReview] = useState(false)

  useEffect(() => {
    if (!user || !product?.id) {
      setCanReview(false)
      return
    }
    apiFetch(`/api/reviews/can-review/${product.id}`)
      .then((res) => setCanReview(Boolean(res.canReview)))
      .catch(() => setCanReview(false))
  }, [user, product?.id])

  useEffect(() => {
    if (!product) return
    const colorParam = searchParams.get('color')
    if (colorParam) {
      const idx = product.variants.findIndex(
        (v) => v.colorName.toLowerCase() === colorParam.toLowerCase()
      )
      if (idx >= 0) {
        setSelectedColorIdx(idx)
        setActiveImage(0)
      }
    }
  }, [product, searchParams])

  if (!product) {
    return (
      <main className="max-w-[1200px] mx-auto px-6 py-24 text-center">
        <p className="text-lg font-medium">Backpack not found.</p>
        <Link to="/collections/all" className="inline-block mt-4 underline text-sm text-[#3A462B]">
          Return to collection
        </Link>
      </main>
    )
  }

  const categoryObj = CATEGORIES.find((c) => c.id === product.category)
  const currentVariant = product.variants[selectedColorIdx] || product.variants[0]
  const images = currentVariant?.images || ['/images/pro-rain-black.png']
  const isWishlisted = isProductWishlisted(product.id)
  const isSoldOut = product.stock === 0
  const isInCart =
    Boolean(user) &&
    cart.some(
      (item) => item.productId === product.id && item.colorName === currentVariant?.colorName
    )
  const prodReviews = getProductReviews(product.id)
  const { avg, count } = getProductRatingStats(product)

  const handleColorChange = (idx) => {
    setSelectedColorIdx(idx)
    setActiveImage(0)
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!commentInput.trim()) return
    try {
      const ok = await addReview({
        productId: product.id,
        rating: ratingInput,
        comment: commentInput.trim(),
      })
      if (!ok) {
        navigate('/auth', { state: { from: location.pathname + location.search } })
        return
      }
      setCommentInput('')
      setRatingInput(5)
    } catch (err) {
      toast.error(err.message || 'Could not submit review')
    }
  }

  return (
    <main className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs text-[#6E6A63] mb-8">
        <Link to="/" className="hover:text-[#141414]">
          Home
        </Link>
        <span>/</span>
        <Link to={categoryObj?.path || '/collections/all'} className="hover:text-[#141414]">
          {categoryObj?.label}
        </Link>
        <span>/</span>
        <span className="text-[#141414] font-medium truncate">{product.name}</span>
      </div>

      {/* Main Split Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left Section: Large Color-Synced Studio Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative bg-[#F7F5F2] border border-[#E5E0D8] rounded-2xl aspect-[4/3.8] flex items-center justify-center overflow-hidden">
            <img
              src={images[activeImage] || images[0]}
              alt={`${product.name} — ${currentVariant.colorName}`}
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = '/images/pro-rain-black.png'
              }}
              className="w-full h-full object-contain p-8 sm:p-12 transition-all duration-300"
            />

            {isSoldOut && (
              <span className="absolute top-4 left-4 bg-white border border-[#141414] px-3 py-1 rounded text-xs font-semibold uppercase tracking-[0.14em]">
                Sold Out
              </span>
            )}

            {images.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImage((prev) => (prev - 1 + images.length) % images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#E5E0D8] flex items-center justify-center hover:border-[#3A462B] cursor-pointer"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setActiveImage((prev) => (prev + 1) % images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#E5E0D8] flex items-center justify-center hover:border-[#3A462B] cursor-pointer"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>

          {/* Thumbnails */}
          <div className="flex flex-wrap gap-3">
            {images.map((img, idx) => (
              <button
                key={`${selectedColorIdx}-${idx}`}
                onClick={() => setActiveImage(idx)}
                className={`w-20 h-20 rounded-xl bg-[#F7F5F2] border p-2 cursor-pointer transition-colors ${
                  activeImage === idx
                    ? 'border-[#3A462B] ring-1 ring-[#3A462B]'
                    : 'border-[#E5E0D8] hover:border-[#141414]'
                }`}
              >
                <img
                  src={img}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.onerror = null
                    e.currentTarget.src = '/images/pro-rain-black.png'
                  }}
                  className="w-full h-full object-contain"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right Section: Purchase Controls & Applicable Details */}
        <div className="lg:col-span-5 flex flex-col">
          <Link
            to={categoryObj?.path || '/collections/all'}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#3A462B] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {categoryObj?.label}
          </Link>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141414] mt-2 leading-tight">
            {product.name}
          </h1>

          {/* Rating + Stock */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 text-xs">
              <Star className="w-4 h-4 fill-[#3A462B] text-[#3A462B]" />
              <span className="font-semibold text-[#141414]">{avg}</span>
              <span className="text-[#6E6A63]">({count} reviews)</span>
            </div>

            <span
              className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                isSoldOut
                  ? 'bg-[#FEE2E2] text-[#991B1B]'
                  : 'bg-[#EEF2EB] text-[#3A462B]'
              }`}
            >
              {isSoldOut ? 'Out of Stock' : `In Stock • ${product.stock} available`}
            </span>
          </div>

          {/* Transparent Flat Price */}
          <div className="mt-5 pb-5 border-b border-[#E5E0D8] flex items-baseline gap-3">
            <span className="text-2xl font-semibold tabular-nums text-[#141414]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <span className="text-xs text-[#6E6A63]">Transparent Flat Pricing • Incl. all taxes</span>
          </div>

          <p className="mt-5 text-sm text-[#44423D] leading-relaxed">{product.description}</p>

          {/* Color Selection */}
          <div className="mt-6 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.12em] font-semibold text-[#141414]">
                Color: <span className="font-normal text-[#5A5751]">{currentVariant.colorName}</span>
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.variants.map((variant, idx) => {
                const active = idx === selectedColorIdx
                return (
                  <button
                    key={variant.colorName}
                    type="button"
                    onClick={() => handleColorChange(idx)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs cursor-pointer transition-colors ${
                      active
                        ? 'border-[#3A462B] bg-[#3A462B] text-white'
                        : 'border-[#E5E0D8] bg-white text-[#141414] hover:border-[#141414]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: variant.colorHex }}
                    />
                    {variant.colorName}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Quantity + Add to Cart + Wishlist */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-[#D4CFC6] bg-white rounded-full px-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={isSoldOut}
                className="p-2.5 hover:text-[#3A462B] disabled:opacity-40 cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="px-3 text-xs font-semibold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                disabled={isSoldOut || quantity >= product.stock}
                className="p-2.5 hover:text-[#3A462B] disabled:opacity-40 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {isInCart ? (
              <button
                type="button"
                onClick={() => navigate('/cart')}
                className="flex-1 bg-[#141414] hover:bg-[#3A462B] text-white py-3.5 px-6 rounded-full text-xs uppercase tracking-[0.14em] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                Go to Cart
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={() => addToCart(product.id, quantity, currentVariant.colorName)}
                disabled={isSoldOut}
                className="flex-1 bg-[#3A462B] hover:bg-[#2D3721] text-white py-3.5 px-6 rounded-full text-xs uppercase tracking-[0.14em] font-medium flex items-center justify-center gap-2 disabled:bg-[#CFCAC2] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                {isSoldOut ? 'Out of Stock' : 'Add to Cart'}
              </button>
            )}

            <button
              onClick={() => toggleWishlist(product.id, currentVariant.colorName)}
              className="w-11 h-11 rounded-full border border-[#D4CFC6] bg-white flex items-center justify-center hover:border-[#3A462B] transition-colors cursor-pointer"
              aria-label="Add to Wishlist"
            >
              <Heart
                className={`w-4 h-4 ${isWishlisted ? 'fill-[#3A462B] text-[#3A462B]' : 'text-[#141414]'}`}
              />
            </button>
          </div>

          {/* Applicable Engineering & Benefit Blocks */}
          <div className="mt-8 space-y-3">
            {product.weightDistribution && (
              <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-4 flex items-start gap-3">
                <Sliders className="w-4 h-4 text-[#3A462B] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-semibold text-[#141414]">
                    Weight-Distribution System ({product.ageGroup})
                  </p>
                  <p className="text-[#5A5751] mt-0.5 leading-relaxed">
                    {product.weightDistribution}
                  </p>
                </div>
              </div>
            )}

            {product.rainCoverSpec && (
              <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-4 flex items-start gap-3">
                <CloudRain className="w-4 h-4 text-[#3A462B] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-semibold text-[#141414]">Integrated Rain-Shield Cover</p>
                  <p className="text-[#5A5751] mt-0.5 leading-relaxed">{product.rainCoverSpec}</p>
                </div>
              </div>
            )}

            {product.bottleLockSpec && (
              <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-4 flex items-start gap-3">
                <Lock className="w-4 h-4 text-[#3A462B] shrink-0 mt-0.5" />
                <div className="text-xs">
                  <p className="font-semibold text-[#141414]">Side Bottle-Lock Mechanism</p>
                  <p className="text-[#5A5751] mt-0.5 leading-relaxed">{product.bottleLockSpec}</p>
                </div>
              </div>
            )}

            <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-4 flex items-start gap-3">
              <Wrench className="w-4 h-4 text-[#3A462B] shrink-0 mt-0.5" />
              <div className="text-xs">
                <p className="font-semibold text-[#141414]">Extra Zip Included</p>
                <p className="text-[#5A5751] mt-0.5">{product.extraZip}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-white border border-[#E5E0D8] rounded-xl p-3.5 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#3A462B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#141414]">{product.warrantyMonths}-Month Warranty</p>
                  <p className="text-[11px] text-[#6E6A63] mt-0.5">Official coverage</p>
                </div>
              </div>
              <div className="bg-white border border-[#E5E0D8] rounded-xl p-3.5 flex items-start gap-2.5">
                <RefreshCw className="w-4 h-4 text-[#3A462B] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#141414]">
                    {product.replacementDays}-Day Replacement
                  </p>
                  <p className="text-[11px] text-[#6E6A63] mt-0.5">Hassle-free exchange</p>
                </div>
              </div>
            </div>
          </div>

          {/* Applicable Technical Specifications */}
          <div className="mt-7 border-t border-[#E5E0D8] pt-5 space-y-2.5 text-xs">
            <h3 className="font-semibold uppercase tracking-[0.12em] text-[#141414] mb-2">
              Specifications
            </h3>
            {product.sku && (
              <div className="flex justify-between">
                <span className="text-[#6E6A63]">SKU / Product ID</span>
                <span className="font-mono font-medium">{product.sku}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[#6E6A63]">Capacity</span>
              <span className="font-medium">{product.capacity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E6A63]">Dimensions</span>
              <span className="font-medium">{product.dimensions}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6E6A63]">Weight</span>
              <span className="font-medium">{product.weight}</span>
            </div>
            {product.ageGroup && (
              <div className="flex justify-between">
                <span className="text-[#6E6A63]">Recommended Age</span>
                <span className="font-medium">{product.ageGroup}</span>
              </div>
            )}
            {product.laptopFit && (
              <div className="flex justify-between">
                <span className="text-[#6E6A63]">Laptop Compartment</span>
                <span className="font-medium">{product.laptopFit}</span>
              </div>
            )}
          </div>

          {/* Key Features */}
          <ul className="mt-6 space-y-2 border-t border-[#E5E0D8] pt-5">
            {product.highlights.map((h, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-[#44423D]">
                <Check className="w-4 h-4 shrink-0 text-[#3A462B]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Customer Reviews & Feedback */}
      <section className="mt-16 pt-12 border-t border-[#E5E0D8] grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141414]">
              Customer Reviews
            </h2>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-4xl font-semibold tabular-nums">{avg}</span>
              <div className="flex items-center gap-0.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${
                      n <= Math.round(avg) ? 'fill-[#3A462B] text-[#3A462B]' : 'text-[#D4CFC6]'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-[#6E6A63]">Based on {count} reviews</span>
            </div>
          </div>

          {canReview ? (
            <form
              onSubmit={handleReviewSubmit}
              className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-5 space-y-4"
            >
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em]">
                Write a Review
              </h3>
              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Your Rating</label>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingInput(star)}
                      className="p-1 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= ratingInput ? 'fill-[#3A462B] text-[#3A462B]' : 'text-[#CFCAC2]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#5A5751] mb-1.5">Your Feedback</label>
                <textarea
                  rows={3}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Share your experience with comfort, zippers, rain cover, or bottle lock..."
                  className="w-full bg-white border border-[#E5E0D8] rounded-lg p-3 text-xs outline-none focus:border-[#3A462B]"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#3A462B] hover:bg-[#2D3721] text-white py-3 rounded-full text-xs uppercase tracking-[0.14em] font-medium cursor-pointer transition-colors"
              >
                Submit Rating & Feedback
              </button>
            </form>
          ) : (
            <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-5 space-y-2 text-xs">
              <p className="font-semibold uppercase tracking-[0.12em] text-[#141414] flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#3A462B]" />
                Verified Buyers Only
              </p>
              <p className="text-[#5A5751] leading-relaxed">
                {user
                  ? 'You can rate and review this backpack once your purchase has been delivered.'
                  : 'Please sign in and purchase this backpack. Review option opens once your order is delivered.'}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 divide-y divide-[#E5E0D8]">
          {prodReviews.length === 0 ? (
            <p className="text-sm text-[#6E6A63] py-6">
              No written reviews yet for this backpack. Be the first to share feedback.
            </p>
          ) : (
            prodReviews.map((rev) => (
              <div key={rev.id} className="py-5 first:pt-0">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{rev.userName}</span>
                    {rev.verified && (
                      <span className="text-[10px] uppercase tracking-wider bg-[#EEF2EB] text-[#3A462B] px-2 py-0.5 rounded-full font-medium">
                        Verified Buyer
                      </span>
                    )}
                    {rev.orderNumber && (
                      <span className="text-[10px] font-mono bg-[#F3EFEA] border border-[#E5E0D8] text-[#5A5751] px-2 py-0.5 rounded-full">
                        Order #{rev.orderNumber}
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-[#7A756D]">{rev.date}</span>
                </div>
                <div className="flex items-center gap-0.5 mt-1.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= rev.rating ? 'fill-[#3A462B] text-[#3A462B]' : 'text-[#D4CFC6]'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-[#44423D] mt-2 leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  )
}
