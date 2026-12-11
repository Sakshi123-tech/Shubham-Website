import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, RefreshCw, ShieldCheck, Tag, Wrench } from 'lucide-react'
import { BRAND_BENEFITS, CATEGORIES } from '../data/catalog'
import { useStore } from '../context/StoreContext'
import ProductCard from '../components/ProductCard'
import FAQSection from '../components/FAQSection'

const HERO_SLIDES = [
  {
    eyebrow: 'PREMIUM BACKPACKS',
    titleLine1: 'Carry More.',
    titleLine2: 'Worry Less.',
    subtitle: 'Designed for comfort. Built for every journey.',
    ctaText: 'Explore Collection',
    ctaTo: '/collections/all',
    image: '/images/cutout-pro-black.png',
  },
  {
    eyebrow: 'AGES 5 – 10 YEARS',
    titleLine1: 'Lighter Strides.',
    titleLine2: 'Balanced Support.',
    subtitle: 'Dynamic weight-distribution harness protects growing shoulders.',
    ctaText: 'Shop Kids Series',
    ctaTo: '/collections/kids-weight-shift',
    image: '/images/cutout-kids-slate.png',
  },
  {
    eyebrow: 'EVERYDAY HYDRATION LOCK',
    titleLine1: 'Bottles Locked.',
    titleLine2: 'Zero Wobble.',
    subtitle: 'Side compression buckle secures flasks tight on every commute.',
    ctaText: 'Shop Bottle-Lock',
    ctaTo: '/collections/everyday-bottle-lock',
    image: '/images/cutout-bottle-olive.png',
  },
]

const BENEFIT_ICONS = {
  'extra-zip': Wrench,
  warranty: ShieldCheck,
  replacement: RefreshCw,
  'flat-pricing': Tag,
}

export default function HomePage() {
  const { products } = useStore()
  const [slideIdx, setSlideIdx] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 6000)
    return () => clearInterval(timer)
  }, [])

  const slide = HERO_SLIDES[slideIdx]
  // Show featured products (or latest bags added by Admin) across categories
  const featuredList = products.filter((p) => p.featured)
  const featuredProducts = (featuredList.length > 0 ? featuredList : products).slice(0, 4)

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-8 space-y-12 sm:space-y-16">
      {/* Section 3: Premium Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#F4EFE8] via-[#EBE3D6] to-[#DFD5C5] border border-[#E5E0D8]">
        {/* Atmospheric Misty Mountain Silhouette SVG */}
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
        >
          <path
            d="M0 320 L240 230 L460 285 L720 175 L960 250 L1210 155 L1440 230 L1440 420 L0 420 Z"
            fill="#D8CEBE"
          />
          <path
            d="M0 360 L310 295 L590 335 L860 245 L1120 305 L1440 240 L1440 420 L0 420 Z"
            fill="#C9BDAA"
          />
        </svg>

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 items-center px-6 sm:px-12 lg:px-14 py-10 sm:py-12 lg:py-14 gap-8">
          {/* Left Copy */}
          <div className="lg:col-span-5 space-y-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#5A5751]">
              {slide.eyebrow}
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.06] tracking-tight text-[#141414]">
              {slide.titleLine1}
              <br />
              {slide.titleLine2}
            </h1>
            <p className="text-sm sm:text-base text-[#44423D] max-w-md leading-relaxed">
              {slide.subtitle}
            </p>

            <div className="pt-2">
              <Link
                to={slide.ctaTo}
                className="inline-flex items-center gap-2.5 bg-[#3A462B] hover:bg-[#2D3721] text-white px-6 py-3 rounded-full text-xs font-medium tracking-wide transition-colors"
              >
                {slide.ctaText}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Center-Right Product Cutout resting on subtle studio rock plinth */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center relative">
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
              <img
                src={slide.image}
                alt={slide.titleLine1}
                className="w-full h-full object-contain drop-shadow-[0_22px_26px_rgba(20,20,20,0.22)] transition-all duration-700"
              />
            </div>
            <div className="w-56 h-3 rounded-full bg-[#3B352C]/20 blur-md -mt-4" />
          </div>

          {/* Far Right Core Guarantees Stack (matches Reference Image 1) */}
          <div className="hidden lg:flex lg:col-span-3 flex-col gap-5 pl-6 border-l border-[#141414]/10">
            <div className="flex items-center gap-3">
              <Wrench className="w-5 h-5 text-[#141414] stroke-[1.5] shrink-0" />
              <span className="text-xs font-medium text-[#141414] leading-snug">
                Extra Zip
                <br />
                <span className="text-[#5A5751] font-normal">Included</span>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#141414] stroke-[1.5] shrink-0" />
              <span className="text-xs font-medium text-[#141414] leading-snug">
                Official
                <br />
                <span className="text-[#5A5751] font-normal">Warranty</span>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <RefreshCw className="w-5 h-5 text-[#141414] stroke-[1.5] shrink-0" />
              <span className="text-xs font-medium text-[#141414] leading-snug">
                15-Day Easy
                <br />
                <span className="text-[#5A5751] font-normal">Replacement</span>
              </span>
            </div>
          </div>
        </div>

        {/* Hero Slide Dots */}
        <div className="relative z-10 px-6 sm:px-12 lg:px-14 pb-5 flex items-center gap-2">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setSlideIdx(idx)}
              aria-label={`Hero slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === slideIdx ? 'w-5 bg-[#3A462B]' : 'w-1.5 bg-[#141414]/25'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Section 4: Three Main Categories (Exact 3-Column Desktop Banners) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            to={cat.path}
            className="group relative bg-[#F3EFEA] hover:bg-[#ECE6DD] border border-[#E5E0D8] hover:border-[#3A462B]/40 rounded-xl p-6 flex items-center justify-between gap-4 overflow-hidden transition-all duration-300 min-h-[168px]"
          >
            <div className="relative z-10 flex flex-col justify-between h-full space-y-6 max-w-[58%]">
              <div>
                <h2 className="text-lg font-semibold text-[#141414] leading-snug">
                  {cat.label}
                </h2>
                <p className="text-xs text-[#5A5751] mt-1">{cat.shortDesc}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141414] group-hover:text-[#3A462B] transition-colors">
                Explore
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </div>

            <div className="w-32 h-32 sm:w-36 sm:h-36 shrink-0 flex items-center justify-center relative">
              <img
                src={cat.heroImage}
                alt={cat.label}
                className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-105 drop-shadow-[0_10px_14px_rgba(20,20,20,0.14)]"
              />
            </div>
          </Link>
        ))}
      </section>

      {/* Section 5: Featured Products (4 Columns Desktop) */}
      <section className="space-y-6">
        <div className="flex items-end justify-between border-b border-[#E5E0D8] pb-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141414]">
              Featured Products
            </h2>
          </div>
          <Link
            to="/collections/all"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141414] hover:text-[#3A462B] transition-colors"
          >
            View All Products
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {featuredProducts.length === 0 ? (
          <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl p-10 text-center text-xs text-[#5A5751]">
            No bags published yet. Add bags in the Admin Portal to showcase them here.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Section 6: Brand Benefits */}
      <section className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-6 sm:p-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {BRAND_BENEFITS.map((benefit) => {
            const Icon = BENEFIT_ICONS[benefit.id] || ShieldCheck
            return (
              <div key={benefit.id} className="space-y-2.5">
                <div className="w-9 h-9 rounded-full bg-white border border-[#E5E0D8] flex items-center justify-center text-[#3A462B]">
                  <Icon className="w-4 h-4 stroke-[1.75]" />
                </div>
                <h3 className="text-sm font-semibold text-[#141414]">{benefit.title}</h3>
                <p className="text-xs text-[#5A5751] leading-relaxed">{benefit.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      {/* Section 7: FAQ Accordion */}
      <FAQSection />
    </main>
  )
}
