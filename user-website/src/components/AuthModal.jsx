import React, { useEffect, useState } from 'react'
import { AlertCircle, RefreshCw, ShieldCheck, Wrench, X } from 'lucide-react'
import { toast } from 'sonner'
import { useStore } from '../context/StoreContext'

export default function AuthModal() {
  const { authModal, closeAuthModal, loginUser, registerUser } = useStore()

  const [mode, setMode] = useState(authModal.defaultTab || 'register')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (authModal.open) {
      setMode(authModal.defaultTab || 'register')
    }
  }, [authModal.open, authModal.defaultTab])

  if (!authModal.open) return null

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
      closeAuthModal()
    } catch (err) {
      toast.error(err.message || 'Authentication failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]">
      <div className="relative w-full max-w-[860px] rounded-2xl overflow-hidden border border-[#E5E0D8] shadow-2xl grid grid-cols-1 md:grid-cols-12 bg-white max-h-[92vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#E5E0D8] flex items-center justify-center text-[#141414] hover:border-[#3A462B] cursor-pointer"
          aria-label="Close popup"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Dark Assurance Panel */}
        <div className="md:col-span-5 bg-[#1C211B] text-[#FAF8F5] p-7 sm:p-8 flex flex-col justify-between gap-6">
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

            <div>
              <h2 className="font-display text-2xl font-semibold leading-snug">
                Welcome to Shubham Carry
              </h2>
              <p className="text-xs text-[#D3CFC7] mt-2 leading-relaxed">
                Register or sign in to save bags to your Wishlist, add items to Cart, and track your
                orders with official warranty coverage.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center space-y-1">
              <Wrench className="w-4 h-4 mx-auto text-[#D3DFC5]" />
              <p className="text-[10px] font-medium leading-tight">Extra Zip Included</p>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center space-y-1">
              <ShieldCheck className="w-4 h-4 mx-auto text-[#D3DFC5]" />
              <p className="text-[10px] font-medium leading-tight">Official Warranty</p>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-2.5 text-center space-y-1">
              <RefreshCw className="w-4 h-4 mx-auto text-[#D3DFC5]" />
              <p className="text-[10px] font-medium leading-tight">15-Day Return</p>
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-7 sm:p-9 flex flex-col justify-center">
          {authModal.message && (
            <div className="mb-4 bg-[#FEF3C7] border border-[#FDE68A] text-[#92400E] rounded-xl px-4 py-2.5 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authModal.message}</span>
            </div>
          )}

          <div className="text-center mb-5">
            <h3 className="font-display text-2xl font-semibold text-[#141414]">
              {mode === 'register' ? 'Create Account' : 'Sign In'}
            </h3>
            <p className="text-xs text-[#6E6A63] mt-1">
              {mode === 'register'
                ? 'Join Shubham Carry in seconds'
                : 'Sign in with your registered email'}
            </p>
          </div>

          <div className="grid grid-cols-2 border border-[#E5E0D8] rounded-full p-1 mb-5 bg-[#FAF8F5]">
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2 rounded-full text-xs uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                mode === 'register' ? 'bg-[#3A462B] text-white font-medium' : 'text-[#5A5751]'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 rounded-full text-xs uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                mode === 'login' ? 'bg-[#3A462B] text-white font-medium' : 'text-[#5A5751]'
              }`}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-[#5A5751] mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter full name"
                    className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3A462B]"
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
                    className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3A462B]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs text-[#5A5751] mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3A462B]"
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
                className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#3A462B]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#3A462B] hover:bg-[#2D3721] disabled:opacity-60 text-white py-3 rounded-full text-xs uppercase tracking-[0.14em] font-medium cursor-pointer transition-colors"
            >
              {submitting ? 'Please wait...' : mode === 'register' ? 'Register Account' : 'Sign In'}
            </button>
          </form>

          <button
            type="button"
            onClick={closeAuthModal}
            className="mt-4 text-center text-[11px] text-[#6E6A63] hover:text-[#141414] underline cursor-pointer"
          >
            Continue browsing without signing in
          </button>
        </div>
      </div>
    </div>
  )
}
