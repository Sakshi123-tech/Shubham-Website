import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

const FAQS = [
  {
    q: 'How does the Kids Weight-Shift (5–10 Years) harness reduce shoulder strain?',
    a: 'Our Kids Weight-Shift backpacks use articulated S-curve straps paired with an adjustable chest and waist stabilizer track. As your child walks, up to 40% of the bag weight balances across their core instead of pulling down on their neck and shoulders.',
  },
  {
    q: 'Is the Professional Rain-Shield cover built into the backpack?',
    a: 'Yes. Every Professional Rain-Shield pack houses a tethered 3000mm waterproof rain cover inside a concealed bottom zipper pocket that wraps over the entire pack in 5 seconds during heavy rain.',
  },
  {
    q: 'What bottle sizes fit in the Everyday Bottle-Lock side pocket?',
    a: 'The expandable side holster fits bottles from 500ml up to 1L insulated steel flasks. Simply tighten the compression cinch strap and lock the buckle so your bottle stays completely secure while walking.',
  },
  {
    q: 'What does "Extra Zip Included" mean?',
    a: 'Every Shubham Carry backpack comes with an expandable extra-zip utility bay plus spare heavy-duty zipper pullers inside the kit so a broken puller never stalls your day.',
  },
  {
    q: 'Why does Shubham Carry have no discount coupons or sales?',
    a: 'We follow a strict Transparent Flat Pricing model. Instead of inflating prices to show fake 50% OFF banners, we price every bag honestly year-round with full warranty and replacement included.',
  },
  {
    q: 'When can I return a bag or write a product review?',
    a: 'Both Return requests and verified Product Reviews unlock automatically once your order is delivered—ensuring genuine customer feedback and smooth 15-day return pickups.',
  },
]

export default function FAQSection() {
  const [openIdx, setOpenIdx] = useState(0)

  return (
    <section id="faq" className="bg-white border border-[#E5E0D8] rounded-2xl p-6 sm:p-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#EFEAE3] pb-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751] font-semibold">
            Common Questions
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141414] mt-1">
            Frequently Asked Questions
          </h2>
        </div>
        <span className="text-xs text-[#6E6A63]">
          Comfort, waterproofing, warranty & returns
        </span>
      </div>

      <div className="divide-y divide-[#EFEAE3]">
        {FAQS.map((item, idx) => {
          const isOpen = openIdx === idx
          return (
            <div key={idx} className="py-4 first:pt-0 last:pb-0">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
              >
                <span className="text-sm font-medium text-[#141414] group-hover:text-[#3A462B] transition-colors">
                  {item.q}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#5A5751] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-[#3A462B]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-2.5 text-xs sm:text-sm text-[#5A5751] leading-relaxed max-w-4xl">
                  {item.a}
                </p>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}
