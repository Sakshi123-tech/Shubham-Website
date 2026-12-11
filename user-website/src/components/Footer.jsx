import React from 'react'
import { Link } from 'react-router-dom'
import { Instagram, Mail, MapPin, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-[#E5E0D8] bg-[#F3EFEA] text-[#141414] mt-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* About SHUBHAM CARRY + Follow Instagram */}
        <div className="space-y-4">
          <p className="text-sm font-bold tracking-[0.2em] uppercase">SHUBHAM CARRY</p>
          <p className="text-xs text-[#5A5751] leading-relaxed">
            Engineered functional backpacks crafted for growing students (5–10 yrs), monsoon
            commuters, and everyday professionals. Honest flat pricing—never inflated, never
            discounted.
          </p>
          <a
            href="https://www.instagram.com/shubhamcarry/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-white border border-[#E5E0D8] hover:border-[#3A462B] px-3.5 py-2 rounded-full text-xs font-medium text-[#141414] transition-colors"
          >
            <Instagram className="w-4 h-4 text-[#3A462B]" />
            Follow @shubhamcarry
          </a>
        </div>

        {/* Collections */}
        <div className="space-y-2.5 text-xs">
          <h4 className="font-semibold uppercase tracking-[0.14em] text-[#141414] mb-3">
            Collections
          </h4>
          <Link to="/collections/kids-weight-shift" className="block text-[#5A5751] hover:text-[#141414]">
            Kids Weight-Shift (5–10 Years)
          </Link>
          <Link to="/collections/professional-rain-shield" className="block text-[#5A5751] hover:text-[#141414]">
            Professional Rain-Shield
          </Link>
          <Link to="/collections/everyday-bottle-lock" className="block text-[#5A5751] hover:text-[#141414]">
            Everyday Bottle-Lock
          </Link>
          <Link to="/collections/all" className="block text-[#5A5751] hover:text-[#141414]">
            All Engineered Bags
          </Link>
        </div>

        {/* Customer Care & Policies */}
        <div className="space-y-2.5 text-xs">
          <h4 className="font-semibold uppercase tracking-[0.14em] text-[#141414] mb-3">
            Policies & Help
          </h4>
          <Link to="/policy" className="block text-[#5A5751] hover:text-[#141414]">
            Return, Refund & Replacement Policy
          </Link>
          <Link to="/policy#replacement" className="block text-[#5A5751] hover:text-[#141414]">
            15-Day Exchange & Warranty
          </Link>
          <a href="/#faq" className="block text-[#5A5751] hover:text-[#141414]">
            Frequently Asked Questions (FAQ)
          </a>
          <Link to="/orders" className="block text-[#5A5751] hover:text-[#141414]">
            My Orders
          </Link>
          <Link to="/wishlist" className="block text-[#5A5751] hover:text-[#141414]">
            Saved Wishlist
          </Link>
        </div>

        {/* Contact & Legal */}
        <div className="space-y-2.5 text-xs text-[#5A5751]">
          <h4 className="font-semibold uppercase tracking-[0.14em] text-[#141414] mb-3">
            Contact & Policies
          </h4>
          <p className="flex items-center gap-2">
            <Mail className="w-3.5 h-3.5 text-[#3A462B]" />
            support@shubhamcarry.com
          </p>
          <p className="flex items-center gap-2">
            <Phone className="w-3.5 h-3.5 text-[#3A462B]" />
            +91 80 4120 8890 (Mon–Sat, 9AM–7PM)
          </p>
          <p className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#3A462B]" />
            Indiranagar, Bengaluru 560038
          </p>
          <div className="pt-2 flex gap-4 text-[11px]">
            <Link to="/policy" className="underline hover:text-[#141414]">
              Return & Refund Policy
            </Link>
            <Link to="/account" className="underline hover:text-[#141414]">
              Account
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[#E5E0D8] px-4 sm:px-8 py-5 text-[11px] text-[#6E6A63]">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 SHUBHAM CARRY. All rights reserved.</span>
          <span>Extra Zip Included • Official Warranty • 15-Day Easy Replacement • Flat Pricing</span>
        </div>
      </div>
    </footer>
  )
}
