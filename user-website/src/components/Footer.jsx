import React from 'react'
import { Link } from 'react-router-dom'
import { Mail, MapPin, Phone } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-[#E5E0D8] bg-[#F3EFEA] text-[#141414] mt-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* About SHUBHAM CARRY */}
        <div className="space-y-3">
          <p className="text-sm font-bold tracking-[0.2em] uppercase">SHUBHAM CARRY</p>
          <p className="text-xs text-[#5A5751] leading-relaxed">
            Engineered functional backpacks crafted for growing students (5–10 yrs), monsoon
            commuters, and everyday professionals. Honest flat pricing—never inflated, never
            discounted.
          </p>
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

        {/* Customer Care */}
        <div className="space-y-2.5 text-xs">
          <h4 className="font-semibold uppercase tracking-[0.14em] text-[#141414] mb-3">
            Customer Support
          </h4>
          <Link to="/orders" className="block text-[#5A5751] hover:text-[#141414]">
            My Orders
          </Link>
          <Link to="/wishlist" className="block text-[#5A5751] hover:text-[#141414]">
            Saved Wishlist
          </Link>
          <Link to="/cart" className="block text-[#5A5751] hover:text-[#141414]">
            Shopping Cart
          </Link>
          <p className="text-[#5A5751]">12–24 Month Official Warranty</p>
          <p className="text-[#5A5751]">15-Day Easy Replacement Policy</p>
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
            <Link to="/account" className="underline hover:text-[#141414]">
              Privacy Policy
            </Link>
            <Link to="/account" className="underline hover:text-[#141414]">
              Terms & Conditions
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
