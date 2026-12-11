import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Heart, ShoppingBag, Star } from 'lucide-react'
import { useStore } from '../context/StoreContext'

export default function ProductCard({ product }) {
  const { user, cart, isProductWishlisted, toggleWishlist, addToCart, getProductRatingStats } =
    useStore()
  const navigate = useNavigate()
  const location = useLocation()

  const variants = product.variants || []
  const [selectedColorIdx, setSelectedColorIdx] = useState(0)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [isHovering, setIsHovering] = useState(false)
  const touchStartX = useRef(null)

  const currentVariant = variants[selectedColorIdx] || variants[0]
  const images = currentVariant?.images || ['/images/pro-rain-black.png']
  const isSoldOut = product.stock === 0
  const isWishlisted = isProductWishlisted(product.id)
  const isInCart =
    Boolean(user) &&
    cart.some(
      (item) => item.productId === product.id && item.colorName === currentVariant?.colorName
    )
  const { avg, count } = getProductRatingStats(product)

  // TUMI-style automatic alternate image cycling while hovering
  useEffect(() => {
    if (!isHovering || images.length <= 1) return
    const firstTimer = setTimeout(() => {
      setActiveImageIdx((prev) => (prev === 0 ? 1 : (prev + 1) % images.length))
    }, 320)

    const interval = setInterval(() => {
      setActiveImageIdx((prev) => (prev + 1) % images.length)
    }, 1300)

    return () => {
      clearTimeout(firstTimer)
      clearInterval(interval)
    }
  }, [isHovering, images.length, selectedColorIdx])

  const handleMouseEnter = () => setIsHovering(true)
  const handleMouseLeave = () => {
    setIsHovering(false)
    setActiveImageIdx(0)
  }

  const handleColorSelect = (e, idx) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedColorIdx(idx)
    setActiveImageIdx(0)
  }

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || images.length <= 1) return
    const delta = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(delta) > 30) {
      if (delta < 0) {
        setActiveImageIdx((prev) => (prev + 1) % images.length)
      } else {
        setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length)
      }
    }
    touchStartX.current = null
  }

  const handleWishlistClick = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    const ok = await toggleWishlist(product.id, currentVariant?.colorName)
    if (!ok) {
      navigate('/auth', { state: { from: location.pathname } })
    }
  }

  const handleAddToCartClick = async () => {
    const ok = await addToCart(product.id, 1, currentVariant?.colorName)
    if (!ok && !isSoldOut) {
      navigate('/auth', { state: { from: location.pathname } })
    }
  }

  return (
    <div className="group flex flex-col">
      {/* Studio Image Surface */}
      <div
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative bg-[#F7F5F2] rounded-xl aspect-[4/4.3] overflow-hidden border border-[#ECE7DF] transition-colors duration-300 group-hover:border-[#D5CEC2]"
      >
        <Link
          to={`/product/${product.id}?color=${encodeURIComponent(currentVariant?.colorName || '')}`}
          className="block w-full h-full relative"
        >
          {images.map((imgUrl, idx) => (
            <img
              key={`${selectedColorIdx}-${idx}`}
              src={imgUrl}
              alt={`${product.name} — ${currentVariant?.colorName || ''}`}
              className={`absolute inset-0 w-full h-full object-contain p-5 transition-all duration-500 ease-out ${
                idx === activeImageIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
              } ${isHovering ? 'scale-[1.035]' : 'scale-100'} ${isSoldOut ? 'opacity-60' : ''}`}
            />
          ))}
        </Link>

        {isSoldOut && (
          <span className="absolute top-3 left-3 bg-white/95 border border-[#141414] px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-[0.14em] text-[#141414]">
            Sold Out
          </span>
        )}

        {/* Wishlist Heart Circle Button */}
        <button
          onClick={handleWishlistClick}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white border border-[#E5E0D8] flex items-center justify-center hover:border-[#3A462B] transition-colors cursor-pointer"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart
            className={`w-4 h-4 stroke-[1.7] ${
              isWishlisted ? 'fill-[#3A462B] text-[#3A462B]' : 'text-[#44423D]'
            }`}
          />
        </button>

        {/* Bottom Overlay Row: Color Swatches (Left) + Image Cycle Indicators (Right) */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1.5 pointer-events-auto">
            {variants.map((variant, idx) => {
              const isSelected = idx === selectedColorIdx
              return (
                <button
                  key={variant.colorName}
                  type="button"
                  onClick={(e) => handleColorSelect(e, idx)}
                  title={variant.colorName}
                  aria-label={`Select color ${variant.colorName}`}
                  className={`w-3.5 h-3.5 rounded-full transition-transform cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-[#3A462B] ring-offset-2 ring-offset-[#F7F5F2] scale-105'
                      : 'ring-1 ring-black/15 hover:scale-110'
                  }`}
                  style={{ backgroundColor: variant.colorHex }}
                />
              )
            })}
          </div>

          {images.length > 1 && (
            <div className="flex items-center gap-1 bg-white/80 backdrop-blur-xs px-2 py-1 rounded-full">
              {images.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === activeImageIdx ? 'w-3 bg-[#3A462B]' : 'w-1.5 bg-[#C5BFB6]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Product Typography Below Frame */}
      <div className="pt-3.5 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${product.id}?color=${encodeURIComponent(currentVariant?.colorName || '')}`}
            className="text-sm font-medium text-[#141414] hover:text-[#3A462B] transition-colors leading-snug"
          >
            {product.name}
          </Link>
          <span className="inline-flex items-center gap-1 text-xs text-[#44423D] shrink-0 pt-0.5">
            <Star className="w-3.5 h-3.5 fill-[#3A462B] text-[#3A462B]" />
            <span className="font-medium text-[#141414]">{avg}</span>
            <span className="text-[#7A756D]">({count})</span>
          </span>
        </div>

        <div className="flex items-center justify-between mt-0.5">
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold tabular-nums text-[#141414]">
              ₹{product.price.toLocaleString('en-IN')}
            </span>
            <span className="text-[11px] text-[#7A756D]">{currentVariant?.colorName}</span>
          </div>

          {isInCart ? (
            <button
              onClick={() => navigate('/cart')}
              className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#141414] bg-[#EEF2EB] border border-[#3A462B] px-2.5 py-1 rounded-full hover:bg-[#3A462B] hover:text-white cursor-pointer transition-colors"
            >
              Go to Cart
              <ArrowRight className="w-3 h-3" />
            </button>
          ) : (
            <button
              onClick={handleAddToCartClick}
              disabled={isSoldOut}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#3A462B] hover:text-[#141414] disabled:text-[#A39E96] disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5 stroke-[1.8]" />
              {isSoldOut ? 'Sold Out' : 'Add to Cart'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
