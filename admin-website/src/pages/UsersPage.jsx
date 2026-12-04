import React, { useEffect, useState } from 'react'
import { Mail, MapPin, Phone, Search, UserCheck, X } from 'lucide-react'
import { useAdmin } from '../context/AdminContext'

export default function UsersPage() {
  const { users, fetchUsers } = useAdmin()
  const [search, setSearch] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)

  useEffect(() => {
    fetchUsers().catch(() => {})
  }, [fetchUsers])

  const filtered = users.filter((u) => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return `${u.name} ${u.email} ${u.phone} ${u.city}`.toLowerCase().includes(q)
  })

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#5A5751]">Customer Directory</p>
        <h1 className="font-display text-3xl font-semibold mt-1">
          All Registered Users ({users.length})
        </h1>
      </div>

      <div className="bg-white border border-[#E5E0D8] rounded-2xl p-4">
        <div className="flex items-center gap-2 border border-[#D4CFC6] rounded-full px-4 py-2 max-w-md bg-[#FAF8F5]">
          <Search className="w-4 h-4 text-[#5A5751]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, email, phone, or city..."
            className="text-xs outline-none w-full bg-transparent"
          />
        </div>
      </div>

      <div className="bg-white border border-[#E5E0D8] rounded-2xl overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#F3EFEA] border-b border-[#E5E0D8] text-[#5A5751] uppercase tracking-wider">
              <th className="py-3.5 px-5">User</th>
              <th className="py-3.5 px-4">Contact</th>
              <th className="py-3.5 px-4">City</th>
              <th className="py-3.5 px-4">Joined</th>
              <th className="py-3.5 px-4">Orders</th>
              <th className="py-3.5 px-4">Total Spend</th>
              <th className="py-3.5 px-5 text-right">Profile</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFEAE3]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-xs text-[#6E6A63]">
                  No registered customers yet.
                </td>
              </tr>
            ) : (
              filtered.map((user) => (
                <tr key={user.id} className="hover:bg-[#FAF8F5]">
                  <td className="py-4 px-5">
                    <p className="font-semibold text-sm text-[#141414]">{user.name}</p>
                    <p className="text-[11px] text-[#6E6A63]">Wishlist: {user.wishlistCount} items</p>
                  </td>
                  <td className="py-4 px-4">
                    <p>{user.email}</p>
                    <p className="text-[11px] text-[#6E6A63]">{user.phone}</p>
                  </td>
                  <td className="py-4 px-4">{user.city}</td>
                  <td className="py-4 px-4 text-[#6E6A63]">{user.joinedAt}</td>
                  <td className="py-4 px-4 font-semibold tabular-nums">{user.orderCount || 0}</td>
                  <td className="py-4 px-4 font-semibold tabular-nums">
                    ₹{(user.totalSpent || 0).toLocaleString('en-IN')}
                  </td>
                  <td className="py-4 px-5 text-right">
                    <button
                      onClick={() => setSelectedUser(user)}
                      className="border border-[#D4CFC6] bg-white px-3.5 py-1.5 rounded-full hover:border-[#3A462B] hover:text-[#3A462B] cursor-pointer"
                    >
                      View Orders
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedUser && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSelectedUser(null)} />
          <aside className="relative w-full max-w-md bg-[#FAF8F5] h-full p-6 overflow-y-auto shadow-2xl space-y-6">
            <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-4">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-[#3A462B]" />
                <h2 className="font-display text-2xl font-semibold">{selectedUser.name}</h2>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-1.5 hover:bg-[#EFEAE3] rounded-full cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs bg-white p-4 rounded-2xl border border-[#E5E0D8]">
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-[#3A462B]" /> {selectedUser.email}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-[#3A462B]" /> {selectedUser.phone}
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#3A462B]" /> {selectedUser.city} • Joined{' '}
                {selectedUser.joinedAt}
              </p>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider mb-3">
                Order History ({selectedUser.orders?.length || 0})
              </h3>
              {!selectedUser.orders || selectedUser.orders.length === 0 ? (
                <p className="text-xs text-[#6E6A63]">This user has not placed any orders yet.</p>
              ) : (
                <div className="space-y-3">
                  {selectedUser.orders.map((o) => (
                    <div
                      key={o.id}
                      className="bg-white border border-[#E5E0D8] rounded-xl p-4 text-xs space-y-1"
                    >
                      <div className="flex justify-between font-semibold">
                        <span>{o.id}</span>
                        <span>₹{(o.totalAmount || 0).toLocaleString('en-IN')}</span>
                      </div>
                      <p className="text-[#6E6A63]">
                        {o.createdAt} • {o.status}
                      </p>
                      <p className="text-[#44423D]">
                        {(o.items || []).map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
