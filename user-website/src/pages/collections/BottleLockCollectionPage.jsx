import React from 'react'
import { Lock, ShieldCheck, SlidersHorizontal, Droplets } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import CollectionFilterLayout from '../../components/CollectionFilterLayout'

export default function BottleLockCollectionPage() {
  const { products } = useStore()
  const bottleProducts = products.filter((p) => p.category === 'normal_bottle')

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">
      {/* Category 3 Hero Banner — Everyday Bottle-Lock */}
      <section className="rounded-2xl bg-gradient-to-r from-[#F3EFEA] via-[#ECE7DF] to-[#E5DFD3] border border-[#E5E0D8] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#3A462B] text-white px-3.5 py-1 rounded-full text-[11px] font-medium tracking-wider uppercase">
            Daily Work • Campus • Hydration Lock
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#141414] leading-tight">
            Everyday Bottle-Lock
          </h1>
          <p className="text-sm sm:text-base text-[#44423D] max-w-2xl leading-relaxed">
            Clean everyday carry engineered with a side bottle holder and adjustable tightening lock
            buckle. Secure 500ml to 1L steel flasks tightly so they never swing or slip.
          </p>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white/85 border border-[#E5E0D8] rounded-xl p-3.5">
              <Lock className="w-4 h-4 text-[#3A462B] mb-1.5" />
              <p className="text-xs font-semibold text-[#141414]">Bottle-Lock Cinch</p>
              <p className="text-[11px] text-[#5A5751] mt-0.5">
                Tightens around slim tumblers or 1L bottles securely.
              </p>
            </div>
            <div className="bg-white/85 border border-[#E5E0D8] rounded-xl p-3.5">
              <Droplets className="w-4 h-4 text-[#3A462B] mb-1.5" />
              <p className="text-xs font-semibold text-[#141414]">Zero-Sway Side Sleeve</p>
              <p className="text-[11px] text-[#5A5751] mt-0.5">
                Reinforced stretch gusset sits flush against the pack.
              </p>
            </div>
            <div className="bg-white/85 border border-[#E5E0D8] rounded-xl p-3.5">
              <SlidersHorizontal className="w-4 h-4 text-[#3A462B] mb-1.5" />
              <p className="text-xs font-semibold text-[#141414]">Extra Zip Utility</p>
              <p className="text-[11px] text-[#5A5751] mt-0.5">
                Padded laptop sleeve + extra zip organizer & spare pullers.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
            <img
              src="/images/cutout-bottle-olive.png"
              alt="Everyday Bottle-Lock Backpack"
              className="w-full h-full object-contain drop-shadow-[0_18px_24px_rgba(20,20,20,0.18)]"
            />
          </div>
        </div>
      </section>

      {/* Bottle-Lock 3-Step Mechanism */}
      <section className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#5A5751] font-semibold">
            Bottle-Lock Mechanism
          </p>
          <h2 className="text-lg font-semibold text-[#141414] mt-1">
            Stay Hydrated. Stay Locked.
          </h2>
        </div>
        <div className="text-xs text-[#44423D] space-y-1">
          <p className="font-semibold text-[#141414]">1. Expandable Reinforced Holster</p>
          <p>Accommodates wide insulated bottles, shakers, or compact umbrellas effortlessly.</p>
        </div>
        <div className="text-xs text-[#44423D] space-y-1">
          <p className="font-semibold text-[#141414]">2. One-Pull Tightening Strap</p>
          <p>Cinch the tension strap and snap the lock buckle so the bottle stays rigid even when running.</p>
        </div>
      </section>

      <CollectionFilterLayout title="Everyday Bottle-Lock Backpacks" products={bottleProducts} />

      <div className="flex items-center gap-2 text-xs text-[#5A5751] pt-2">
        <ShieldCheck className="w-4 h-4 text-[#3A462B]" />
        <span>Includes Extra Zip organizer, 12-Month Warranty & 15-Day Easy Replacement.</span>
      </div>
    </main>
  )
}
