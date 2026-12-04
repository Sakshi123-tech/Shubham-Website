import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { MapPin, Plus, Trash2, User } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'

export default function AccountPage() {
  const { user, updateProfile, logout, addresses, addAddress, removeAddress, setDefaultAddress } =
    useStore()

  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [savedMsg, setSavedMsg] = useState(false)

  const [newLabel, setNewLabel] = useState('Work')
  const [newStreet, setNewStreet] = useState('')
  const [newCity, setNewCity] = useState('')
  const [newPin, setNewPin] = useState('')

  if (!user) {
    return (
      <main className="max-w-[600px] mx-auto px-4 py-20 text-center space-y-4">
        <User className="w-10 h-10 mx-auto text-[#3A462B]" />
        <h1 className="font-display text-3xl font-semibold">Sign in to Your Account</h1>
        <p className="text-xs text-[#5A5751]">
          Access your saved addresses, profile details, and order history.
        </p>
        <Link
          to="/auth"
          className="inline-block bg-[#3A462B] text-white px-7 py-3 rounded-full text-xs uppercase tracking-[0.14em]"
        >
          Sign In / Register
        </Link>
      </main>
    )
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    await updateProfile({ name, email, phone })
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2200)
  }

  const handleAddAddress = async (e) => {
    e.preventDefault()
    if (!newStreet.trim() || !newCity.trim() || !newPin.trim()) return
    await addAddress({
      label: newLabel,
      fullName: name,
      phone,
      street: newStreet.trim(),
      city: newCity.trim(),
      pincode: newPin.trim(),
      isDefault: addresses.length === 0,
    })
    setNewStreet('')
    setNewCity('')
    setNewPin('')
  }

  return (
    <main className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="border-b border-[#E5E0D8] pb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">My Account</p>
          <h1 className="font-display text-3xl font-semibold mt-1">
            Profile & Address Management
          </h1>
        </div>
        <button
          onClick={logout}
          className="border border-[#D4CFC6] hover:border-[#991B1B] hover:text-[#991B1B] px-5 py-2 rounded-full text-xs cursor-pointer"
        >
          Sign Out
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Personal Information */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 bg-white border border-[#E5E0D8] rounded-2xl p-6 space-y-4 self-start"
        >
          <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">
            Personal Information
          </h2>
          <div>
            <label className="block text-xs text-[#5A5751] mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter full name"
              className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5A5751] mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
            />
          </div>
          <div>
            <label className="block text-xs text-[#5A5751] mb-1">Phone Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. +91 98765 43210"
              className="w-full border border-[#D4CFC6] rounded-lg px-3 py-2.5 text-sm outline-none focus:border-[#3A462B]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#3A462B] hover:bg-[#2D3721] text-white py-3 rounded-full text-xs uppercase tracking-[0.14em] font-medium cursor-pointer"
          >
            {savedMsg ? 'Profile Updated ✓' : 'Save Changes'}
          </button>
        </form>

        {/* Address Management */}
        <div className="lg:col-span-7 space-y-6">
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">Saved Addresses</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {addresses.map((addr) => {
                const addrId = addr._id || addr.id
                return (
                  <div
                    key={addrId}
                    className={`bg-white border rounded-2xl p-4 text-xs space-y-2 ${
                      addr.isDefault ? 'border-[#3A462B]' : 'border-[#E5E0D8]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#141414]">
                        <MapPin className="w-3.5 h-3.5 text-[#3A462B]" />
                        {addr.label}
                      </span>
                      {addr.isDefault && (
                        <span className="bg-[#EEF2EB] text-[#3A462B] px-2 py-0.5 rounded-full text-[10px] font-semibold">
                          Default
                        </span>
                      )}
                    </div>
                    <p className="text-[#44423D]">
                      {addr.street}, {addr.city} {addr.pincode}
                    </p>
                    <div className="pt-2 flex items-center justify-between border-t border-[#EFEAE3]">
                      {!addr.isDefault ? (
                        <button
                          type="button"
                          onClick={() => setDefaultAddress(addrId)}
                          className="text-[#3A462B] underline cursor-pointer"
                        >
                          Set Default
                        </button>
                      ) : (
                        <span />
                      )}
                      <button
                        type="button"
                        onClick={() => removeAddress(addrId)}
                        className="text-[#7A756D] hover:text-[#991B1B] cursor-pointer"
                        aria-label="Delete address"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <form
            onSubmit={handleAddAddress}
            className="bg-[#F3EFEA] border border-[#E5E0D8] rounded-2xl p-6 space-y-4"
          >
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[#3A462B]" />
              Add New Address
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Select value={newLabel} onValueChange={setNewLabel}>
                <SelectTrigger className="rounded-lg h-9 w-full">
                  <SelectValue placeholder="Label" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Home">Home</SelectItem>
                  <SelectItem value="Work">Work</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              <input
                type="text"
                required
                placeholder="City"
                value={newCity}
                onChange={(e) => setNewCity(e.target.value)}
                className="bg-white border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none"
              />
              <input
                type="text"
                required
                placeholder="PIN Code"
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                className="bg-white border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Street / Apartment / Landmark"
              value={newStreet}
              onChange={(e) => setNewStreet(e.target.value)}
              className="w-full bg-white border border-[#D4CFC6] rounded-lg px-3 py-2 text-xs outline-none"
            />
            <button
              type="submit"
              className="bg-[#3A462B] hover:bg-[#2D3721] text-white px-6 py-2.5 rounded-full text-xs uppercase tracking-[0.12em] cursor-pointer"
            >
              Save Address
            </button>
          </form>
        </div>
      </div>
    </main>
  )
}
