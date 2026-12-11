import express from 'express'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import Return from '../models/Return.js'
import User from '../models/User.js'
import { protect, requireRoles } from '../middleware/auth.js'
import { normalizeOrderFinancials } from './order.routes.js'

const router = express.Router()

const CATEGORIES = [
  { id: 'kids_ergonomic', label: 'Kids Weight-Shift', color: '#3A462B' },
  { id: 'pro_rain', label: 'Professional Rain-Shield', color: '#1C211B' },
  { id: 'normal_bottle', label: 'Everyday Bottle-Lock', color: '#A37B54' },
]

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Enforce Admin RBAC on all /api/admin/* routes
router.use(protect, requireRoles('admin'))

// GET /api/admin/dashboard?year=2026
router.get('/dashboard', async (req, res) => {
  try {
    const [products, rawOrders, returns, usersCount] = await Promise.all([
      Product.find().sort({ createdAt: -1 }),
      Order.find().sort({ createdAt: -1 }),
      Return.find().sort({ createdAt: -1 }),
      User.countDocuments({ role: 'user' }),
    ])

    const orders = rawOrders.map(normalizeOrderFinancials)

    const currentYear = new Date().getFullYear()
    const yearsSet = new Set([currentYear])
    orders.forEach((o) => {
      if (o.createdAt) yearsSet.add(new Date(o.createdAt).getFullYear())
    })
    returns.forEach((r) => {
      if (r.createdAt) yearsSet.add(new Date(r.createdAt).getFullYear())
    })
    const availableYears = Array.from(yearsSet).sort((a, b) => b - a)
    const selectedYear = Number(req.query.year) || currentYear

    // Initialize 12-month Jan-Dec MoM dataset
    const monthlyData = MONTH_NAMES.map((month, idx) => ({
      month,
      monthIndex: idx,
      revenue: 0,
      tax: 0,
      cogs: 0,
      profit: 0,
      ordersCount: 0,
      unitsSold: 0,
      returnsCount: 0,
    }))

    const productCatMap = new Map()
    products.forEach((p) => productCatMap.set(p._id.toString(), p.category))

    const categorySalesMap = new Map(
      CATEGORIES.map((c) => [c.id, { id: c.id, name: c.label, color: c.color, revenue: 0, units: 0, orders: 0 }])
    )

    orders.forEach((o) => {
      const dt = new Date(o.createdAt)
      if (dt.getFullYear() === selectedYear) {
        const m = dt.getMonth()
        monthlyData[m].revenue += Number(o.totalAmount || 0)
        monthlyData[m].tax = Math.round((monthlyData[m].tax + Number(o.taxAmount || 0)) * 100) / 100
        monthlyData[m].cogs = Math.round((monthlyData[m].cogs + Number(o.cogsAmount || 0)) * 100) / 100
        monthlyData[m].profit = Math.round((monthlyData[m].profit + Number(o.profitAmount || 0)) * 100) / 100
        monthlyData[m].ordersCount += 1
        monthlyData[m].unitsSold += Number(o.totalItemCount || 0)

        ;(o.items || []).forEach((item) => {
          const catId = item.category || productCatMap.get(String(item.productId)) || 'normal_bottle'
          const entry = categorySalesMap.get(catId)
          if (entry) {
            entry.revenue += Number(item.price || 0) * Number(item.quantity || 1)
            entry.units += Number(item.quantity || 1)
            entry.orders += 1
          }
        })
      }
    })

    returns.forEach((r) => {
      const dt = new Date(r.createdAt)
      if (dt.getFullYear() === selectedYear) {
        monthlyData[dt.getMonth()].returnsCount += 1
      }
    })

    const totalRevenue = orders.reduce((s, o) => s + Number(o.totalAmount || 0), 0)
    const totalTax = Math.round(orders.reduce((s, o) => s + Number(o.taxAmount || 0), 0) * 100) / 100
    const totalCogs = Math.round(orders.reduce((s, o) => s + Number(o.cogsAmount || 0), 0) * 100) / 100
    const totalProfit = Math.round(orders.reduce((s, o) => s + Number(o.profitAmount || 0), 0) * 100) / 100
    const pendingOrders = orders.filter((o) => o.status === 'Placed').length
    const totalStockUnits = products.reduce((s, p) => s + (p.stock || 0), 0)
    const outOfStockCount = products.filter((p) => (p.stock || 0) === 0).length
    const pendingReturns = returns.filter((r) => ['Requested', 'Approved'].includes(r.status)).length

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
      selectedYear,
      availableYears,
      stats: {
        totalRevenue,
        totalTax,
        totalCogs,
        totalProfit,
        totalOrders: orders.length,
        pendingOrders,
        totalReturns: returns.length,
        pendingReturns,
        registeredUsers: usersCount,
        totalProducts: products.length,
        totalStockUnits,
        outOfStockCount,
      },
      monthlyData,
      categoryBreakdown: Array.from(categorySalesMap.values()),
      categoryStats,
      recentOrders: orders.slice(0, 5),
      lowStockProducts,
    })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load dashboard summary' })
  }
})

// GET /api/admin/returns — Dedicated Return Dashboard API
router.get('/returns', async (_req, res) => {
  try {
    const [returns, totalOrders] = await Promise.all([
      Return.find().sort({ createdAt: -1 }),
      Order.countDocuments(),
    ])

    const totalReturns = returns.length
    const pendingPickups = returns.filter((r) => ['Requested', 'Approved'].includes(r.status)).length
    const refundedAmount = returns
      .filter((r) => r.status === 'Refunded')
      .reduce((s, r) => s + Number(r.refundAmount || 0), 0)
    const returnRate =
      totalOrders > 0 ? Number(((totalReturns / totalOrders) * 100).toFixed(1)) : 0

    res.json({
      stats: {
        totalReturns,
        pendingPickups,
        refundedAmount,
        returnRate,
      },
      returns,
    })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load returns dashboard' })
  }
})

// PATCH /api/admin/returns/:id/status
router.patch('/returns/:id/status', async (req, res) => {
  try {
    const { status } = req.body
    const ret = await Return.findById(req.params.id)
    if (!ret) return res.status(404).json({ message: 'Return record not found' })

    const prevStatus = ret.status
    ret.status = status
    await ret.save()

    // Restock items once picked up or refunded (only once)
    const restockStates = ['Picked Up', 'Refunded']
    if (!restockStates.includes(prevStatus) && restockStates.includes(status)) {
      for (const item of ret.items || []) {
        if (item.productId) {
          await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } })
        }
      }
    }

    if (status === 'Refunded') {
      await Order.findByIdAndUpdate(ret.orderId, { paymentStatus: 'Refunded', status: 'Returned' })
    }

    res.json({ returnRecord: ret })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update return status' })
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
