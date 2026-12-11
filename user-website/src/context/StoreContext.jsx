import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { toast as sonnerToast } from 'sonner'
import { USER_TOKEN_KEY, apiFetch, resolveImageUrl } from '../lib/api'

const StoreContext = createContext(null)

function normalizeProduct(p) {
  return {
    ...p,
    id: p._id || p.id,
    variants: (p.variants || []).map((v) => ({
      ...v,
      images: (v.images || []).map((img) =>
        resolveImageUrl(typeof img === 'string' ? img : img.url)
      ),
    })),
  }
}

function normalizeOrder(o) {
  return {
    ...o,
    id: o.orderNumber || o._id || o.id,
    _id: o._id,
    createdAt: o.createdAt ? String(o.createdAt).slice(0, 10) : '',
    items: (o.items || []).map((item) => ({
      ...item,
      productId: item.productId?._id || item.productId,
      image: resolveImageUrl(item.image),
    })),
  }
}

function normalizeReview(r) {
  return {
    ...r,
    id: r._id || r.id,
    productId: r.productId?._id || r.productId,
    date: r.createdAt ? String(r.createdAt).slice(0, 10) : r.date || '',
  }
}

export function StoreProvider({ children }) {
  const [products, setProducts] = useState([])
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [user, setUser] = useState(null)
  const [wishlist, setWishlist] = useState([])
  const [cart, setCart] = useState([])
  const [orders, setOrders] = useState([])
  const [reviews, setReviews] = useState([])
  const [addresses, setAddresses] = useState([])
  const [authModal, setAuthModal] = useState({
    open: false,
    message: '',
    defaultTab: 'register',
  })
  const bootedRef = useRef(false)

  const openAuthModal = useCallback((message = '', defaultTab = 'login') => {
    setAuthModal({ open: true, message, defaultTab })
  }, [])

  const closeAuthModal = useCallback(() => {
    sessionStorage.setItem('sc_reg_popup_seen', '1')
    setAuthModal((prev) => ({ ...prev, open: false, message: '' }))
  }, [])

  const showToast = (message, type = 'success') => {
    if (type === 'error') sonnerToast.error(message)
    else if (type === 'info') sonnerToast.info(message)
    else sonnerToast.success(message)
  }

  const refreshCatalog = useCallback(async () => {
    try {
      const [prodRes, revRes] = await Promise.all([
        apiFetch('/api/products'),
        apiFetch('/api/reviews'),
      ])
      setProducts((prodRes.products || []).map(normalizeProduct))
      setReviews((revRes.reviews || []).map(normalizeReview))
    } finally {
      setLoadingProducts(false)
    }
  }, [])

  const fetchMyOrders = useCallback(async () => {
    if (!localStorage.getItem(USER_TOKEN_KEY)) return []
    const ordRes = await apiFetch('/api/orders/my')
    const list = (ordRes.orders || []).map(normalizeOrder)
    setOrders(list)
    return list
  }, [])

  const hydrateUserSession = useCallback(async (userObj) => {
    setUser(userObj)
    setAddresses(userObj.addresses || [])
    setWishlist(
      (userObj.wishlist || []).map((w) => ({
        productId: w.productId?._id || w.productId,
        colorName: w.colorName,
      }))
    )
    setCart(
      (userObj.cart || []).map((c) => ({
        productId: c.productId?._id || c.productId,
        colorName: c.colorName,
        quantity: c.quantity,
      }))
    )
  }, [])

  useEffect(() => {
    if (bootedRef.current) return
    bootedRef.current = true
    refreshCatalog()
    const token = localStorage.getItem(USER_TOKEN_KEY)
    if (!token) {
      if (sessionStorage.getItem('sc_reg_popup_seen') !== '1') {
        openAuthModal('', 'register')
      }
      return
    }
    apiFetch('/api/auth/me')
      .then((res) => hydrateUserSession(res.user))
      .catch(() => {
        localStorage.removeItem(USER_TOKEN_KEY)
        if (sessionStorage.getItem('sc_reg_popup_seen') !== '1') {
          openAuthModal('', 'register')
        }
      })
  }, [refreshCatalog, hydrateUserSession, openAuthModal])

  const loginUser = async (email, password) => {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    localStorage.setItem(USER_TOKEN_KEY, data.token)
    await hydrateUserSession(data.user)
    showToast(`Welcome, ${data.user.name}`)
    return data.user
  }

  const registerUser = async ({ name, email, phone, password }) => {
    const data = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, phone, password }),
    })
    localStorage.setItem(USER_TOKEN_KEY, data.token)
    await hydrateUserSession(data.user)
    showToast(`Welcome, ${data.user.name}`)
    return data.user
  }

  const logout = () => {
    localStorage.removeItem(USER_TOKEN_KEY)
    setUser(null)
    setWishlist([])
    setCart([])
    setOrders([])
    setAddresses([])
    showToast('Signed out')
  }

  const updateProfile = async ({ name, email, phone }) => {
    const data = await apiFetch('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ name, email, phone }),
    })
    setUser(data.user)
    showToast('Profile updated')
  }

  const isProductWishlisted = (productId) =>
    Boolean(user) && wishlist.some((item) => item.productId === productId)

  const toggleWishlist = async (productId, colorName) => {
    if (!user) {
      const msg = 'You must login or register first to save bags to your wishlist.'
      showToast(msg, 'error')
      openAuthModal(msg, 'login')
      return false
    }
    const data = await apiFetch('/api/user/wishlist/toggle', {
      method: 'POST',
      body: JSON.stringify({ productId, colorName }),
    })
    setWishlist(
      (data.wishlist || []).map((w) => ({
        productId: w.productId?._id || w.productId,
        colorName: w.colorName,
      }))
    )
    const product = products.find((p) => p.id === productId)
    showToast(data.saved ? `Saved ${product?.name || 'bag'} to wishlist` : 'Removed from wishlist')
    return true
  }

  const addToCart = async (productId, qty = 1, colorName) => {
    if (!user) {
      const msg = 'You must login or register first to add bags to your cart.'
      showToast(msg, 'error')
      openAuthModal(msg, 'login')
      return false
    }
    const product = products.find((p) => p.id === productId)
    if (!product || product.stock <= 0) return false

    const data = await apiFetch('/api/user/cart', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity: qty, colorName }),
    })
    setCart(
      (data.cart || []).map((c) => ({
        productId: c.productId?._id || c.productId,
        colorName: c.colorName,
        quantity: c.quantity,
      }))
    )
    showToast(`Added ${product.name} (${colorName || 'Default'}) to cart`)
    return true
  }

  const updateCartQty = async (productId, colorName, delta) => {
    const data = await apiFetch('/api/user/cart', {
      method: 'PATCH',
      body: JSON.stringify({ productId, colorName, delta }),
    })
    setCart(
      (data.cart || []).map((c) => ({
        productId: c.productId?._id || c.productId,
        colorName: c.colorName,
        quantity: c.quantity,
      }))
    )
  }

  const removeFromCart = async (productId, colorName) => {
    const params = new URLSearchParams({ productId, colorName })
    const data = await apiFetch(`/api/user/cart/item?${params.toString()}`, {
      method: 'DELETE',
    })
    setCart(
      (data.cart || []).map((c) => ({
        productId: c.productId?._id || c.productId,
        colorName: c.colorName,
        quantity: c.quantity,
      }))
    )
  }

  const clearCart = async () => {
    await apiFetch('/api/user/cart', { method: 'DELETE' })
    setCart([])
  }

  const placeOrder = async ({ shippingAddress, paymentMethod }) => {
    if (!user || cart.length === 0) return null
    const data = await apiFetch('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ shippingAddress, paymentMethod }),
    })
    const created = normalizeOrder(data.order)
    setOrders((prev) => [created, ...prev])
    setCart([])
    await refreshCatalog()
    showToast(`Order ${created.id} confirmed`)
    return created
  }

  const requestOrderReturn = async (orderId, reason) => {
    const data = await apiFetch(`/api/orders/my/${orderId}/return`, {
      method: 'POST',
      body: JSON.stringify({ reason }),
    })
    const updated = normalizeOrder(data.order)
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)))
    showToast(`Return requested for ${updated.id}`)
    return updated
  }

  const addAddress = async (addr) => {
    const data = await apiFetch('/api/auth/addresses', {
      method: 'POST',
      body: JSON.stringify(addr),
    })
    setAddresses(data.addresses || [])
    showToast('Address saved')
  }

  const removeAddress = async (addrId) => {
    const data = await apiFetch(`/api/auth/addresses/${addrId}`, {
      method: 'DELETE',
    })
    setAddresses(data.addresses || [])
    showToast('Address removed')
  }

  const setDefaultAddress = async (addrId) => {
    const data = await apiFetch(`/api/auth/addresses/${addrId}/default`, {
      method: 'PATCH',
    })
    setAddresses(data.addresses || [])
    showToast('Default address updated')
  }

  const addReview = async ({ productId, rating, comment }) => {
    if (!user) {
      showToast('Please login first to submit a review.')
      return false
    }
    const data = await apiFetch('/api/reviews', {
      method: 'POST',
      body: JSON.stringify({ productId, rating, comment }),
    })
    setReviews((prev) => [normalizeReview(data.review), ...prev])
    await refreshCatalog()
    showToast('Thank you for your feedback!')
    return true
  }

  const getProductReviews = (productId) => reviews.filter((r) => r.productId === productId)

  const getProductRatingStats = (product) => {
    const prodRevs = getProductReviews(product.id)
    if (prodRevs.length === 0) {
      return { avg: product.rating, count: product.reviewCount || 0 }
    }
    const sum = prodRevs.reduce((acc, r) => acc + r.rating, 0)
    return {
      avg: Number((sum / prodRevs.length).toFixed(1)),
      count: prodRevs.length,
    }
  }

  const cartDetails = user
    ? cart
        .map((item) => {
          const product = products.find((p) => p.id === item.productId)
          if (!product) return null
          const variant =
            product.variants.find((v) => v.colorName === item.colorName) || product.variants[0]
          return { ...item, product, variant }
        })
        .filter(Boolean)
    : []

  const cartCount = cartDetails.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cartDetails.reduce((sum, item) => sum + item.product.price * item.quantity, 0)

  return (
    <StoreContext.Provider
      value={{
        products,
        loadingProducts,
        wishlist: user ? wishlist : [],
        isProductWishlisted,
        cart: cartDetails,
        cartCount,
        cartTotal,
        orders: user ? orders : [],
        fetchMyOrders,
        reviews,
        user,
        loginUser,
        registerUser,
        updateProfile,
        logout,
        addresses,
        addAddress,
        removeAddress,
        setDefaultAddress,
        showToast,
        authModal,
        openAuthModal,
        closeAuthModal,
        toggleWishlist,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        requestOrderReturn,
        addReview,
        getProductReviews,
        getProductRatingStats,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
