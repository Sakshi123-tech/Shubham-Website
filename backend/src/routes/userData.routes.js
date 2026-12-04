import express from 'express'
import User from '../models/User.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import { adminOnly, customerOnly, protect } from '../middleware/auth.js'

const router = express.Router()

// GET /api/user/wishlist
router.get('/wishlist', protect, customerOnly, async (req, res) => {
  res.json({ wishlist: req.user.wishlist || [] })
})

// POST /api/user/wishlist/toggle
router.post('/wishlist/toggle', protect, customerOnly, async (req, res) => {
  try {
    const { productId, colorName } = req.body
    const product = await Product.findById(productId)
    if (!product) return res.status(404).json({ message: 'Bag not found' })

    const user = await User.findById(req.user._id)
    const exists = user.wishlist.some((w) => w.productId.toString() === productId)
    if (exists) {
      user.wishlist = user.wishlist.filter((w) => w.productId.toString() !== productId)
    } else {
      user.wishlist.push({
        productId: product._id,
        colorName: colorName || product.variants?.[0]?.colorName || 'Default',
      })
    }
    await user.save()
    res.json({ wishlist: user.wishlist, saved: !exists })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update wishlist' })
  }
})

// GET /api/user/cart
router.get('/cart', protect, customerOnly, async (req, res) => {
  res.json({ cart: req.user.cart || [] })
})

// POST /api/user/cart (Add item to cart)
router.post('/cart', protect, customerOnly, async (req, res) => {
  try {
    const { productId, colorName, quantity = 1 } = req.body
    const product = await Product.findById(productId)
    if (!product) return res.status(404).json({ message: 'Bag not found' })
    if (product.stock <= 0) return res.status(400).json({ message: 'Bag is out of stock' })

    const resolvedColor = colorName || product.variants?.[0]?.colorName || 'Default'
    const user = await User.findById(req.user._id)
    const existing = user.cart.find(
      (c) => c.productId.toString() === productId && c.colorName === resolvedColor
    )
    if (existing) {
      existing.quantity = Math.min(product.stock, existing.quantity + Number(quantity))
    } else {
      user.cart.push({
        productId: product._id,
        colorName: resolvedColor,
        quantity: Math.min(product.stock, Number(quantity)),
      })
    }
    await user.save()
    res.json({ cart: user.cart })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to add to cart' })
  }
})

// PATCH /api/user/cart (Update quantity delta)
router.patch('/cart', protect, customerOnly, async (req, res) => {
  try {
    const { productId, colorName, delta } = req.body
    const product = await Product.findById(productId)
    if (!product) return res.status(404).json({ message: 'Bag not found' })

    const user = await User.findById(req.user._id)
    user.cart = user.cart
      .map((item) => {
        if (item.productId.toString() !== productId || item.colorName !== colorName) return item
        const nextQty = Math.min(product.stock, item.quantity + Number(delta))
        return { productId: item.productId, colorName: item.colorName, quantity: nextQty }
      })
      .filter((item) => item.quantity > 0)

    await user.save()
    res.json({ cart: user.cart })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update cart' })
  }
})

// DELETE /api/user/cart/item
router.delete('/cart/item', protect, customerOnly, async (req, res) => {
  try {
    const { productId, colorName } = req.query
    const user = await User.findById(req.user._id)
    user.cart = user.cart.filter(
      (item) => !(item.productId.toString() === productId && item.colorName === colorName)
    )
    await user.save()
    res.json({ cart: user.cart })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to remove cart item' })
  }
})

// DELETE /api/user/cart (Clear cart)
router.delete('/cart', protect, customerOnly, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    user.cart = []
    await user.save()
    res.json({ cart: [] })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to clear cart' })
  }
})

// GET /api/user/admin/all (Admin: All registered customer accounts with order stats)
router.get('/admin/all', protect, adminOnly, async (_req, res) => {
  try {
    const customers = await User.find({ role: 'user' })
      .select('-passwordHash')
      .sort({ createdAt: -1 })
    const orders = await Order.find()

    const enriched = customers.map((u) => {
      const userOrders = orders.filter((o) => o.userId.toString() === u._id.toString())
      const totalSpent = userOrders.reduce((s, o) => s + o.totalAmount, 0)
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
      }
    })

    res.json({ users: enriched })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch users' })
  }
})

export default router
