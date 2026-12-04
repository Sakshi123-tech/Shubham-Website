import express from 'express'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'
import { protect, requireRoles } from '../middleware/auth.js'

const router = express.Router()

const CATEGORIES = [
  { id: 'kids_ergonomic', label: 'Kids Weight-Shift (5–10 Yrs)' },
  { id: 'pro_rain', label: 'Professional Rain-Shield' },
  { id: 'normal_bottle', label: 'Everyday Bottle-Lock' },
]

// Enforce Admin RBAC on all /api/admin/* routes
router.use(protect, requireRoles('admin'))

// GET /api/admin/dashboard
router.get('/dashboard', async (_req, res) => {
  try {
    const [products, orders, usersCount] = await Promise.all([
      Product.find().sort({ createdAt: -1 }),
      Order.find().sort({ createdAt: -1 }),
      User.countDocuments({ role: 'user' }),
    ])

    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0)
    const pendingOrders = orders.filter((o) => o.status === 'Placed').length
    const totalStockUnits = products.reduce((sum, p) => sum + (p.stock || 0), 0)
    const outOfStockCount = products.filter((p) => (p.stock || 0) === 0).length

    const categoryStats = CATEGORIES.map((cat) => {
      const catProds = products.filter((p) => p.category === cat.id)
      return {
        id: cat.id,
        label: cat.label,
        skuCount: catProds.length,
        units: catProds.reduce((s, p) => s + (p.stock || 0), 0),
      }
    })

    const lowStockProducts = products.filter((p) => p.stock <= 6)

    res.json({
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        pendingOrders,
        registeredUsers: usersCount,
        totalProducts: products.length,
        totalStockUnits,
        outOfStockCount,
      },
      categoryStats,
      recentOrders: orders.slice(0, 5),
      lowStockProducts,
    })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load dashboard summary' })
  }
})

// GET /api/admin/users — Single API returning registered customers + their order metrics & history
router.get('/users', async (req, res) => {
  try {
    const { search } = req.query
    const userFilter = { role: 'user' }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i')
      userFilter.$or = [
        { name: regex },
        { email: regex },
        { phone: regex },
        { city: regex },
      ]
    }

    const [customers, orders] = await Promise.all([
      User.find(userFilter).select('-passwordHash').sort({ createdAt: -1 }),
      Order.find().sort({ createdAt: -1 }),
    ])

    const ordersByUser = new Map()
    orders.forEach((o) => {
      const uid = o.userId.toString()
      if (!ordersByUser.has(uid)) ordersByUser.set(uid, [])
      ordersByUser.get(uid).push({
        id: o.orderNumber || o._id,
        _id: o._id,
        createdAt: o.createdAt ? o.createdAt.toISOString().slice(0, 10) : '',
        status: o.status,
        totalAmount: o.totalAmount,
        warrantyCode: o.warrantyCode,
        items: o.items,
      })
    })

    const users = customers.map((u) => {
      const userOrders = ordersByUser.get(u._id.toString()) || []
      const totalSpent = userOrders.reduce((s, o) => s + (o.totalAmount || 0), 0)
      return {
        id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone || '—',
        city: u.city || u.addresses?.[0]?.city || '—',
        joinedAt: u.createdAt.toISOString().slice(0, 10),
        wishlistCount: u.wishlist?.length || 0,
        orderCount: userOrders.length,
        totalSpent,
        orders: userOrders,
      }
    })

    res.json({ users })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch users list' })
  }
})

export default router
