import express from 'express'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'
import { adminOnly, customerOnly, protect } from '../middleware/auth.js'

const router = express.Router()

// POST /api/orders (Customer places order from cart)
router.post('/', protect, customerOnly, async (req, res) => {
  try {
    const { shippingAddress, paymentMethod = 'UPI' } = req.body
    if (!shippingAddress) {
      return res.status(400).json({ message: 'Shipping address is required' })
    }

    const user = await User.findById(req.user._id)
    if (!user || !user.cart || user.cart.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' })
    }

    const items = []
    for (const c of user.cart) {
      const product = await Product.findById(c.productId)
      if (!product) {
        return res.status(404).json({ message: 'A bag in your cart is no longer available' })
      }
      if (product.stock < c.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name} (${product.stock} left)`,
        })
      }
      const variant =
        product.variants.find((v) => v.colorName === c.colorName) || product.variants[0]
      items.push({
        productId: product._id,
        name: product.name,
        colorName: c.colorName,
        price: product.price,
        quantity: c.quantity,
        image: variant?.images?.[0]?.url || '',
        warrantyMonths: product.warrantyMonths,
        replacementDays: product.replacementDays,
      })
    }

    // Decrement stock
    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } })
    }

    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    const count = await Order.countDocuments()
    const orderNum = `SC-${1052 + count}`
    const maxWarranty = Math.max(...items.map((i) => i.warrantyMonths))

    const order = await Order.create({
      orderNumber: orderNum,
      userId: user._id,
      customerName: user.name,
      customerEmail: user.email,
      items,
      totalAmount,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Pay on Delivery' : 'Paid',
      status: 'Placed',
      warrantyCode: `WR-${orderNum}-${maxWarranty}M`,
    })

    user.cart = []
    await user.save()

    res.status(201).json({ order })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to place order' })
  }
})

// GET /api/orders/my (Customer's orders)
router.get('/my', protect, customerOnly, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 })
    res.json({ orders })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch orders' })
  }
})

// GET /api/orders/my/:id (Customer's single order by _id or orderNumber)
router.get('/my/:id', protect, customerOnly, async (req, res) => {
  try {
    const { id } = req.params
    const order = await Order.findOne({
      userId: req.user._id,
      $or: [{ orderNumber: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])],
    })
    if (!order) return res.status(404).json({ message: 'Order not found' })
    res.json({ order })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch order details' })
  }
})

// GET /api/orders/admin/all (Admin: all orders)
router.get('/admin/all', protect, adminOnly, async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.json({ orders })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch all orders' })
  }
})

// PATCH /api/orders/admin/:id/status (Admin: update order status)
router.patch('/admin/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    )
    if (!order) return res.status(404).json({ message: 'Order not found' })
    res.json({ order })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update status' })
  }
})

export default router
