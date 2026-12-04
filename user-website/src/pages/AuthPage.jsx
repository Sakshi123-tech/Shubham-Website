import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { RefreshCw, ShieldCheck, Wrench } from 'lucide-react'
import { toast } from 'sonner'
import { useStore } from '../context/StoreContext'

export default function AuthPage() {
  const { loginUser, registerUser } = useStore()
  const navigate = useNavigate()
  const location = useLocation()

  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = location.state?.from || '/'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (mode === 'login') {
        await loginUser(email.trim(), password)
      } else {
        await registerUser({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        })
      }
      navigate(redirectTo, { replace: true })
    } catch (err) {
      toast.error(err.message || 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="max-w-[920px] mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="rounded-2xl overflow-hidden border border-[#E5E0D8] shadow-lg grid grid-cols-1 md:grid-cols-12 bg-white">
        {/* Left Dark Brand Assurance Panel */}
        <div className="md:col-span-6 bg-[#1C211B] text-[#FAF8F5] p-8 sm:p-10 flex flex-col justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 36 28"
                className="w-7 h-5 text-white shrink-0"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M2 25L12.5 5L20 19L24.5 11.5L34 25H2Z"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-sm font-bold tracking-[0.2em] uppercase">SHUBHAM CARRY</span>
            </div>

            <div className="pt-2">
              <h1 className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
                Welcome to Shubham Carry
              </h1>
              <p className="text-xs text-[#D3CFC7] mt-2 leading-relaxed">
                Sign in to save backpacks to your Wishlist, manage your Cart, and track orders with
                automatic Warranty registration.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-4">
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 text-center space-y-1.5">
              <Wrench className="w-4 h-4 mx-auto text-[#D3DFC5]" />
              <p className="text-[11px] font-medium leading-tight">Extra Zip Included</p>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 text-center space-y-1.5">
              <ShieldCheck className="w-4 h-4 mx-auto text-[#D3DFC5]" />
              <p className="text-[11px] font-medium leading-tight">Up to 24M Warranty</p>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 text-center space-y-1.5">
              <RefreshCw className="w-4 h-4 mx-auto text-[#D3DFC5]" />
              <p className="text-[11px] font-medium leading-tight">15-Day Replacement</p>
            </div>
          </div>
        </div>

        {/* Right Sign In / Create Account Form */}
        <div className="md:col-span-6 p-8 sm:p-10 flex flex-col justify-center">
          <div className="text-center mb-6">
            <h2 className="font-display text-2xl font-semibold text-[#141414]">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </h2>
            <p className="text-xs text-[#6E6A63] mt-1">
              {mode === 'login'
                ? 'Access your Wishlist, Cart & Orders'
                : 'Register for Shubham Carry account'}
            </p>
          </div>

          <div className="grid grid-cols-2 border border-[#E5E0D8] rounded-full p-1 mb-5 bg-[#FAF8F5]">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 rounded-full text-xs uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                mode === 'login' ? 'bg-[#3A462B] text-white font-medium' : 'text-[#5A5751]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2 rounded-full text-xs uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                mode === 'register' ? 'bg-[#3A462B] text-white font-medium' : 'text-[#5A5751]'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs text-[#5A5751] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#5A5751] mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs text-[#5A5751] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#5A5751] mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#3A462B] hover:bg-[#2D3721] disabled:opacity-60 text-white py-3.5 rounded-full text-xs uppercase tracking-[0.14em] font-medium cursor-pointer transition-colors"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
