import React from 'react'
import { CloudRain, Laptop, Layers, ShieldCheck } from 'lucide-react'
import { useStore } from '../../context/StoreContext'
import CollectionFilterLayout from '../../components/CollectionFilterLayout'

export default function ProRainCollectionPage() {
  const { products } = useStore()
  const proProducts = products.filter((p) => p.category === 'pro_rain')

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-10">
      {/* Category 2 Hero Banner — Professional Rain-Shield */}
      <section className="rounded-2xl bg-gradient-to-r from-[#EAE8E4] via-[#F2EFE9] to-[#E2DFD8] border border-[#E5E0D8] p-6 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 items-center gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="inline-flex items-center gap-2 bg-[#141414] text-white px-3.5 py-1 rounded-full text-[11px] font-medium tracking-wider uppercase">
            Work • Travel • Monsoon Shield
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#141414] leading-tight">
            Professional Rain-Shield
          </h1>
          <p className="text-sm sm:text-base text-[#44423D] max-w-2xl leading-relaxed">
            Tailored for laptops, executive documents, and unpredictable rain. Every pack houses a
            quick-deploy waterproof rain cover inside its base pocket alongside storm-sealed zips.
          </p>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-white/85 border border-[#E5E0D8] rounded-xl p-3.5">
              <CloudRain className="w-4 h-4 text-[#3A462B] mb-1.5" />
              <p className="text-xs font-semibold text-[#141414]">5-Second Rain Cover</p>
              <p className="text-[11px] text-[#5A5751] mt-0.5">
                Tethered 3000mm waterproof cover stored in base zip.
              </p>
            </div>
            <div className="bg-white/85 border border-[#E5E0D8] rounded-xl p-3.5">
              <Laptop className="w-4 h-4 text-[#3A462B] mb-1.5" />
              <p className="text-xs font-semibold text-[#141414]">16" Laptop Vault</p>
              <p className="text-[11px] text-[#5A5751] mt-0.5">
                Suspended false-bottom sleeve protects against drops.
              </p>
            </div>
            <div className="bg-white/85 border border-[#E5E0D8] rounded-xl p-3.5">
              <Layers className="w-4 h-4 text-[#3A462B] mb-1.5" />
              <p className="text-xs font-semibold text-[#141414]">Extra Zip Expander</p>
              <p className="text-[11px] text-[#5A5751] mt-0.5">
                Multi-compartment organization + spare storm pullers.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex items-center justify-center gap-4">
          <div className="w-56 h-56 sm:w-72 sm:h-72 flex items-center justify-center">
            <img
              src="/images/cutout-pro-black.png"
              alt="Professional Rain-Shield Backpack"
              className="w-full h-full object-contain drop-shadow-[0_18px_24px_rgba(20,20,20,0.2)]"
            />
          </div>
        </div>
      </section>

      {/* Rain-Shield Feature Architecture */}
      <section className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#5A5751] font-semibold">
            Rain-Shield Engineering
          </p>
          <h2 className="text-lg font-semibold text-[#141414] mt-1">
            Built for Downpours
          </h2>
        </div>
        <div className="text-xs text-[#44423D] space-y-1">
          <p className="font-semibold text-[#141414]">Concealed Base Storm Pocket</p>
          <p>Unzip the lower gusset and wrap the seam-sealed cover over your entire backpack.</p>
        </div>
        <div className="text-xs text-[#44423D] space-y-1">
          <p className="font-semibold text-[#141414]">Multi-Bay Tech Organization</p>
          <p>Dedicated chargers, folio divider, passport security pocket & luggage pass-through.</p>
        </div>
      </section>

      <CollectionFilterLayout title="Professional Rain-Shield Backpacks" products={proProducts} />

      <div className="flex items-center gap-2 text-xs text-[#5A5751] pt-2">
        <ShieldCheck className="w-4 h-4 text-[#3A462B]" />
        <span>Backed by 24-Month Official Warranty & 15-Day Easy Replacement.</span>
      </div>
    </main>
  )
}
