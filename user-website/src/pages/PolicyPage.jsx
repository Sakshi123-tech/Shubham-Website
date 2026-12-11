import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CreditCard, RefreshCw, RotateCcw, ShieldCheck } from 'lucide-react'

const POLICIES = [
  {
    id: 'return',
    icon: RotateCcw,
    title: '1. Return Policy',
    summary: '15-Day Easy Return Window After Delivery',
    points: [
      'Returns can be initiated from your Order Details page only after your order status is marked Delivered.',
      'Eligible within 15 calendar days from the delivery date.',
      'Backpacks must be unused, unwashed, and returned with original tags, Extra Zip pouch, and spare zipper pullers.',
      'Doorstep pickup is arranged within 48 hours of return confirmation.',
    ],
  },
  {
    id: 'refund',
    icon: CreditCard,
    title: '2. Refund Policy',
    summary: '100% Transparent Refund Processing',
    points: [
      'Once the returned backpack passes our quality check after pickup, your refund is initiated within 24 hours.',
      'Prepaid orders (UPI / Card) are refunded directly to the original payment source in 5–7 business days.',
      'Cash on Delivery (COD) orders are refunded via instant UPI transfer or NEFT to your verified bank details.',
      'Zero restocking or hidden deduction fees.',
    ],
  },
  {
    id: 'replacement',
    icon: RefreshCw,
    title: '3. Replacement & Exchange Policy',
    summary: 'Color Exchange & Defect Replacement',
    points: [
      'Received a damaged item, stitching defect, or zipper issue? You qualify for a priority free replacement within 15 days of delivery.',
      'Want a different color variant of the same bag? Request an exchange within 15 days of delivery (subject to stock availability).',
      'Every replacement pack ships with a fresh Extra Zip accessory kit and retains your original Warranty Certificate.',
    ],
  },
  {
    id: 'warranty',
    icon: ShieldCheck,
    title: '4. Official Warranty Coverage',
    summary: '12 to 24-Month Manufacturer Warranty',
    points: [
      'Every order automatically issues a unique Warranty Code (visible in your Order Details and Tax Invoice).',
      'Covers zipper tracks, slider pullers, weight-shift buckles, bottle-lock straps, and load-bearing seams.',
      'Normal wear-and-tear or sharp-object cuts are excluded from warranty coverage.',
    ],
  },
]

export default function PolicyPage() {
  return (
    <main className="max-w-[1160px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-xs font-medium text-[#5A5751] hover:text-[#141414]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>

      <div className="border-b border-[#E5E0D8] pb-6">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">
          SHUBHAM CARRY CUSTOMER PROMISE
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#141414] mt-1">
          Return, Refund, Replacement & Exchange Policy
        </h1>
        <p className="text-xs sm:text-sm text-[#5A5751] mt-2 max-w-2xl">
          Clear, honest policies built around transparent flat pricing—no hidden clauses.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {POLICIES.map((section) => {
          const Icon = section.icon
          return (
            <section
              key={section.id}
              id={section.id}
              className="bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#F3EFEA] border border-[#E5E0D8] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-[#3A462B]" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[#141414]">{section.title}</h2>
                  <p className="text-xs text-[#3A462B] font-medium mt-0.5">{section.summary}</p>
                </div>
              </div>

              <ul className="space-y-2 text-xs text-[#44423D] leading-relaxed">
                {section.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-[#3A462B] font-bold">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>

      <div className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div>
          <p className="font-semibold text-[#141414]">Need help with an existing order?</p>
          <p className="text-[#5A5751] mt-0.5">
            Visit your Orders page or write to billing@shubhamcarry.com / support@shubhamcarry.com.
          </p>
        </div>
        <Link
          to="/orders"
          className="bg-[#3A462B] hover:bg-[#2D3721] text-white px-5 py-2.5 rounded-full font-medium"
        >
          Go to My Orders
        </Link>
      </div>
    </main>
  )
}
