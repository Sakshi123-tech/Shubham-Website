import React from 'react'
import { Feather, ShieldCheck, Sliders, Sparkles } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import CollectionFilterLayout from '../../components/CollectionFilterLayout'

export default function KidsCollectionPage() {
  const { products } = useStore()
  const kidsProducts = products.filter((p) => p.category === 'kids_ergonomic')

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">
      {/* Category 1 Hero Banner — Kids Weight-Shift (Ages 5–10) */}
      <section className="rounded-2xl bg-gradient-to-r from-[#EEF2EE] via-[#F3EFEA] to-[#EAE4DA] border border-[#E5E0D8] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#3A462B] text-white px-3.5 py-1 rounded-full text-[11px] font-medium tracking-wider uppercase">
            Age Group: 5 – 10 Years
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#141414] leading-tight">
            Kids Weight-Shift Series
          </h1>
          <p className="text-sm sm:text-base text-[#44423D] max-w-2xl leading-relaxed">
            Built so school books never weigh down growing shoulders. Our dynamic suspension track
            balances load naturally as your child walks, climbs stairs, or runs to the school bus.
          </p>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white/85 border border-[#E5E0D8] rounded-xl p-3.5">
              <Sliders className="w-4 h-4 text-[#3A462B] mb-1.5" />
              <p className="text-xs font-semibold text-[#141414]">Auto Load-Balance</p>
              <p className="text-[11px] text-[#5A5751] mt-0.5">
                Shifts weight away from shoulders while walking.
              </p>
            </div>
            <div className="bg-white/85 border border-[#E5E0D8] rounded-xl p-3.5">
              <Feather className="w-4 h-4 text-[#3A462B] mb-1.5" />
              <p className="text-xs font-semibold text-[#141414]">S-Curve Comfort</p>
              <p className="text-[11px] text-[#5A5751] mt-0.5">
                Breathable spine padding tailored for ages 5–10.
              </p>
            </div>
            <div className="bg-white/85 border border-[#E5E0D8] rounded-xl p-3.5">
              <Sparkles className="w-4 h-4 text-[#3A462B] mb-1.5" />
              <p className="text-xs font-semibold text-[#141414]">Extra Zip + 24M Warranty</p>
              <p className="text-[11px] text-[#5A5751] mt-0.5">
                Includes spare zipper pullers & 15-day replacement.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
            <img
              src="/images/cutout-kids-slate.png"
              alt="Kids Weight-Shift Backpack"
              className="w-full h-full object-contain drop-shadow-[0_18px_24px_rgba(20,20,20,0.18)]"
            />
          </div>
        </div>
      </section>

      {/* Weight-Distribution Engineering Explainer Strip */}
      <section className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#5A5751] font-semibold">
            How Weight-Shift Works
          </p>
          <h2 className="text-lg font-semibold text-[#141414] mt-1">
            3-Point Posture Protection
          </h2>
        </div>
        <div className="text-xs text-[#44423D] space-y-1">
          <p className="font-semibold text-[#141414]">1. Articulated Upper Load-Lifters</p>
          <p>Pulls top weight close to the upper back so books never sag backward.</p>
        </div>
        <div className="text-xs text-[#44423D] space-y-1">
          <p className="font-semibold text-[#141414]">2. Chest & Waist Stabilizer Track</p>
          <p>Redistributes walking momentum safely across the core instead of shoulder joints.</p>
        </div>
      </section>

      {/* Product Collection Grid */}
      <CollectionFilterLayout title="Kids Weight-Shift Backpacks" products={kidsProducts} />

      <div className="flex items-center gap-2 text-xs text-[#5A5751] pt-2">
        <ShieldCheck className="w-4 h-4 text-[#3A462B]" />
        <span>All Kids Weight-Shift bags include 24-Month Warranty & Extra Zip spare hardware.</span>
      </div>
    </main>
  )
}
