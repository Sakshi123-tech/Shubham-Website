import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { ADMIN_TOKEN_KEY, apiFetch } from '../lib/api'

const AdminContext = createContext(null)

export function formatDateParts(isoValue) {
  if (!isoValue) return { date: '—', time: '—' }
  const dt = new Date(isoValue)
  if (Number.isNaN(dt.getTime())) return { date: String(isoValue).slice(0, 10), time: '—' }
  return {
    date: dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    time: dt.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true }),
  }
}

function normalizeProduct(p) {
  return { ...p, id: p._id || p.id }
}

function normalizeOrder(o) {
  const { date, time } = formatDateParts(o.createdAt)
  return {
    ...o,
    id: o.orderNumber || o._id,
    _id: o._id,
    rawCreatedAt: o.createdAt,
    createdAt: o.createdAt ? String(o.createdAt).slice(0, 10) : '',
    orderDate: date,
    orderTime: time,
  }
}

function normalizeReturn(r) {
  const { date, time } = formatDateParts(r.createdAt)
  return {
    ...r,
    id: r.returnNumber || r._id,
    _id: r._id,
    returnDate: date,
    returnTime: time,
  }
}

export function AdminProvider({ children }) {
  const [adminUser, setAdminUser] = useState(null)
  const [authChecking, setAuthChecking] = useState(true)
  const [dashboard, setDashboard] = useState(null)
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [returnsData, setReturnsData] = useState({
    stats: { totalReturns: 0, pendingPickups: 0, refundedAmount: 0, returnRate: 0 },
    returns: [],
  })
  const [users, setUsers] = useState([])
  const [reviews, setReviews] = useState([])
  const verifiedOnceRef = useRef(false)
  const inFlightRef = useRef({})

  const notify = (msg) => {
    toast.success(msg)
  }

  const dedupedFetch = useCallback((key, fetcher) => {
    if (inFlightRef.current[key]) return inFlightRef.current[key]
    const p = fetcher().finally(() => {
      delete inFlightRef.current[key]
    })
    inFlightRef.current[key] = p
    return p
  }, [])

  const fetchDashboard = useCallback(
    (year) =>
      dedupedFetch(`dashboard-${year || 'default'}`, async () => {
        const qs = year ? `?year=${year}` : ''
        const dashRes = await apiFetch(`/api/admin/dashboard${qs}`)
        const normalized = {
          ...dashRes,
          recentOrders: (dashRes.recentOrders || []).map(normalizeOrder),
          lowStockProducts: (dashRes.lowStockProducts || []).map(normalizeProduct),
        }
        setDashboard(normalized)
        return normalized
      }),
    [dedupedFetch]
  )

  const fetchProducts = useCallback(
    () =>
      dedupedFetch('products', async () => {
        const prodRes = await apiFetch('/api/products')
        const list = (prodRes.products || []).map(normalizeProduct)
        setProducts(list)
        return list
      }),
    [dedupedFetch]
  )

  const fetchOrders = useCallback(
    () =>
      dedupedFetch('orders', async () => {
        const ordRes = await apiFetch('/api/orders/admin/all')
        const list = (ordRes.orders || []).map(normalizeOrder)
        setOrders(list)
        return list
      }),
    [dedupedFetch]
  )

  const fetchReturns = useCallback(
    () =>
      dedupedFetch('returns', async () => {
        const retRes = await apiFetch('/api/admin/returns')
        const normalized = {
          stats: retRes.stats || {
            totalReturns: 0,
            pendingPickups: 0,
            refundedAmount: 0,
            returnRate: 0,
          },
          returns: (retRes.returns || []).map(normalizeReturn),
        }
        setReturnsData(normalized)
        return normalized
      }),
    [dedupedFetch]
  )

  const fetchUsers = useCallback(
    () =>
      dedupedFetch('users', async () => {
        const usrRes = await apiFetch('/api/admin/users')
        const list = usrRes.users || []
        setUsers(list)
        return list
      }),
    [dedupedFetch]
  )

  const fetchReviews = useCallback(
    () =>
      dedupedFetch('reviews', async () => {
        const revRes = await apiFetch('/api/reviews/admin/all')
        const list = revRes.reviews || []
        setReviews(list)
        return list
      }),
    [dedupedFetch]
  )

  useEffect(() => {
    if (verifiedOnceRef.current) return
    verifiedOnceRef.current = true

    const token = localStorage.getItem(ADMIN_TOKEN_KEY)
    if (!token) {
      setAuthChecking(false)
      return
    }
    apiFetch('/api/auth/me')
      .then((res) => {
        if (res.user?.role === 'admin') {
          setAdminUser(res.user)
        } else {
          localStorage.removeItem(ADMIN_TOKEN_KEY)
        }
      })
      .catch(() => {
        localStorage.removeItem(ADMIN_TOKEN_KEY)
      })
      .finally(() => setAuthChecking(false))
  }, [])

  const loginAdmin = async (email, password) => {
    const data = await apiFetch('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    localStorage.setItem(ADMIN_TOKEN_KEY, data.token)
    setAdminUser(data.user)
    notify(`Signed in as ${data.user.name}`)
  }

  const logoutAdmin = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY)
    setAdminUser(null)
    setDashboard(null)
    setProducts([])
    setOrders([])
    setReturnsData({
      stats: { totalReturns: 0, pendingPickups: 0, refundedAmount: 0, returnRate: 0 },
      returns: [],
    })
    setUsers([])
    setReviews([])
  }

  const uploadBagImages = async (files, stockLabel) => {
    const fd = new FormData()
    files.forEach((f) => fd.append('images', f))
    fd.append('stockLabel', stockLabel || 'Studio View')
    const data = await apiFetch('/api/uploads/bag-images', {
      method: 'POST',
      body: fd,
    })
    return data.images || []
  }

  const updateProductStock = async (productId, delta) => {
    const data = await apiFetch(`/api/products/${productId}/stock`, {
      method: 'PATCH',
      body: JSON.stringify({ delta }),
    })
    const updated = normalizeProduct(data.product)
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    notify('Stock updated')
  }

  const saveProduct = async (productData) => {
    if (productData.id) {
      const data = await apiFetch(`/api/products/${productData.id}`, {
        method: 'PUT',
        body: JSON.stringify(productData),
      })
      const updated = normalizeProduct(data.product)
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      notify(`Updated ${updated.name}`)
    } else {
      const data = await apiFetch('/api/products', {
        method: 'POST',
        body: JSON.stringify(productData),
      })
      const created = normalizeProduct(data.product)
      setProducts((prev) => [created, ...prev])
      notify(`Added ${created.name} to catalog`)
    }
  }

  const deleteProduct = async (productId) => {
    await apiFetch(`/api/products/${productId}`, { method: 'DELETE' })
    setProducts((prev) => prev.filter((p) => p.id !== productId))
    notify('Bag removed from catalog')
  }

  const updateOrderStatus = async (orderMongoId, nextStatus) => {
    const data = await apiFetch(`/api/orders/admin/${orderMongoId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    })
    const updated = normalizeOrder(data.order)
    setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)))
    notify(`Order ${updated.id} marked as ${nextStatus}`)
  }

  const updateOrderPaymentStatus = async (orderMongoId, paymentStatus) => {
    const data = await apiFetch(`/api/orders/admin/${orderMongoId}/payment-status`, {
      method: 'PATCH',
      body: JSON.stringify({ paymentStatus }),
    })
    const updated = normalizeOrder(data.order)
    setOrders((prev) => prev.map((o) => (o._id === updated._id ? updated : o)))
    notify(`Payment for ${updated.id} marked as ${paymentStatus}`)
  }

  const updateReturnStatus = async (returnMongoId, status) => {
    const data = await apiFetch(`/api/admin/returns/${returnMongoId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
    const updated = normalizeReturn(data.returnRecord)
    setReturnsData((prev) => ({
      ...prev,
      returns: prev.returns.map((r) => (r._id === updated._id ? updated : r)),
    }))
    fetchReturns().catch(() => {})
    notify(`Return ${updated.id} marked as ${status}`)
  }

  const deleteReview = async (reviewId) => {
    await apiFetch(`/api/reviews/admin/${reviewId}`, { method: 'DELETE' })
    setReviews((prev) => prev.filter((r) => r.id !== reviewId))
    notify('Review removed')
  }

  return (
    <AdminContext.Provider
      value={{
        adminUser,
        authChecking,
        loginAdmin,
        logoutAdmin,
        setAdminUser: logoutAdmin,
        dashboard,
        products,
        orders,
        returnsData,
        users,
        reviews,
        fetchDashboard,
        fetchProducts,
        fetchOrders,
        fetchReturns,
        fetchUsers,
        fetchReviews,
        uploadBagImages,
        updateProductStock,
        saveProduct,
        deleteProduct,
        updateOrderStatus,
        updateOrderPaymentStatus,
        updateReturnStatus,
        deleteReview,
      }}
    >
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider')
  return ctx
}
