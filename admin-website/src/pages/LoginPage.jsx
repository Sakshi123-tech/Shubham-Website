import React, { useState } from 'react'
import { Lock } from 'lucide-react'
import { toast } from 'sonner'
import { useAdmin } from '../context/AdminContext'

export default function LoginPage() {
  const { loginAdmin } = useAdmin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      await loginAdmin(email.trim(), password)
    } catch (err) {
      toast.error(err.message || 'Invalid admin credentials')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-[#E5E0D8] rounded-2xl p-8 sm:p-10 shadow-sm">
        <div className="w-10 h-10 rounded-full bg-[#F3EFEA] border border-[#E5E0D8] flex items-center justify-center mx-auto mb-4">
          <Lock className="w-4 h-4 text-[#3A462B]" />
        </div>

        <p className="text-center text-base font-bold tracking-[0.2em] uppercase text-[#141414]">
          SHUBHAM CARRY
        </p>
        <p className="text-center text-[11px] uppercase tracking-[0.18em] text-[#5A5751] mt-1">
          Admin Portal Login
        </p>

        <form onSubmit={handleLogin} className="mt-7 space-y-4">
          <div>
            <label className="block text-xs text-[#5A5751] mb-1">Admin Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter admin email"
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
            {submitting ? 'Signing In...' : 'Sign In to Admin Portal'}
          </button>
        </form>
      </div>
    </div>
  )
}
