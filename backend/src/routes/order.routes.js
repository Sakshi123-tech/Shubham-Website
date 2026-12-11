import express from 'express'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import Return from '../models/Return.js'
import User from '../models/User.js'
import { adminOnly, customerOnly, protect } from '../middleware/auth.js'

const router = express.Router()

function computeItemFinancials(product, quantity) {
  const lineTotal = Number(product.price) * Number(quantity)
  const taxRate = Number(product.taxRate ?? 18)
  const baseTotal = Math.round((lineTotal / (1 + taxRate / 100)) * 100) / 100
  const taxAmount = Math.round((lineTotal - baseTotal) * 100) / 100
  const cogsUnit =
    product.cogs !== undefined && product.cogs !== null
      ? Number(product.cogs)
      : Math.round((Number(product.price) / (1 + taxRate / 100)) * 0.55)
  const cogsTotal = Math.round(cogsUnit * Number(quantity) * 100) / 100
  const profitAmount = Math.round((baseTotal - cogsTotal) * 100) / 100

  return { baseTotal, taxRate, taxAmount, cogsUnit, cogsTotal, profitAmount }
}

export function normalizeOrderFinancials(orderObj) {
  const o = orderObj.toObject ? orderObj.toObject() : { ...orderObj }
  const items = (o.items || []).map((item) => {
    const qty = Number(item.quantity || 1)
    const lineTotal = Number(item.price || 0) * qty
    const taxRate = Number(item.taxRate ?? 18)
    const baseTotal = lineTotal / (1 + taxRate / 100)
    const taxAmount =
      item.taxAmount && item.taxAmount > 0
        ? item.taxAmount
        : Math.round((lineTotal - baseTotal) * 100) / 100
    const cogsTotal =
      item.cogsTotal && item.cogsTotal > 0
        ? item.cogsTotal
        : Math.round(baseTotal * 0.55 * 100) / 100
    const profitAmount =
      item.profitAmount !== undefined && item.profitAmount !== 0
        ? item.profitAmount
        : Math.round((baseTotal - cogsTotal) * 100) / 100

    return {
      ...item,
      sku: item.sku || `SC-BAG-${String(item.productId || '').slice(-4).toUpperCase() || '0000'}`,
      taxRate,
      taxAmount,
      cogsTotal,
      profitAmount,
    }
  })

  const totalItemCount =
    o.totalItemCount || items.reduce((s, i) => s + Number(i.quantity || 1), 0)
  const taxAmount =
    o.taxAmount && o.taxAmount > 0
      ? o.taxAmount
      : Math.round(items.reduce((s, i) => s + i.taxAmount, 0) * 100) / 100
  const cogsAmount =
    o.cogsAmount && o.cogsAmount > 0
      ? o.cogsAmount
      : Math.round(items.reduce((s, i) => s + i.cogsTotal, 0) * 100) / 100
  const baseAmount =
    o.baseAmount && o.baseAmount > 0
      ? o.baseAmount
      : Math.round((Number(o.totalAmount || 0) - taxAmount) * 100) / 100
  const profitAmount =
    o.profitAmount !== undefined && o.profitAmount !== 0
      ? o.profitAmount
      : Math.round((baseAmount - cogsAmount) * 100) / 100

  return {
    ...o,
    invoiceNumber: o.invoiceNumber || `INV-${o.orderNumber || 'SC'}`,
    items,
    totalItemCount,
    baseAmount,
    taxAmount,
    cogsAmount,
    profitAmount,
  }
}

async function ensureReturnForOrder(order, reason = 'Admin marked order as Returned') {
  const existing = await Return.findOne({ orderId: order._id })
  if (existing) return existing

  const norm = normalizeOrderFinancials(order)
  const count = await Return.countDocuments()
  const returnNumber = `RET-${1001 + count}`

  return Return.create({
    returnNumber,
    orderId: order._id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    items: norm.items.map((i) => ({
      productId: i.productId,
      sku: i.sku,
      name: i.name,
      colorName: i.colorName,
      quantity: i.quantity,
      price: i.price,
    })),
    totalItemCount: norm.totalItemCount,
    reason,
    refundAmount: order.totalAmount,
    taxReversed: norm.taxAmount,
    cogsRecovered: norm.cogsAmount,
    status: 'Requested',
  })
}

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
    let baseAmount = 0
    let taxAmount = 0
    let cogsAmount = 0
    let profitAmount = 0
    let totalItemCount = 0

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
      const fin = computeItemFinancials(product, c.quantity)

      baseAmount += fin.baseTotal
      taxAmount += fin.taxAmount
      cogsAmount += fin.cogsTotal
      profitAmount += fin.profitAmount
      totalItemCount += Number(c.quantity)

      items.push({
        productId: product._id,
        sku: product.sku || `SC-BAG-${product._id.toString().slice(-4).toUpperCase()}`,
        name: product.name,
        category: product.category,
        colorName: c.colorName,
        price: product.price,
        cogsUnit: fin.cogsUnit,
        taxRate: fin.taxRate,
        taxAmount: fin.taxAmount,
        cogsTotal: fin.cogsTotal,
        profitAmount: fin.profitAmount,
        quantity: c.quantity,
        image: variant?.images?.[0]?.url || '',
        warrantyMonths: product.warrantyMonths,
        replacementDays: product.replacementDays,
      })
    }

    for (const item of items) {
      await Product.findByIdAndUpdate(item.productId, { $inc: { stock: -item.quantity } })
    }

    const totalAmount = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
    const count = await Order.countDocuments()
    const orderNum = `SC-${1052 + count}`
    const maxWarranty = Math.max(...items.map((i) => i.warrantyMonths))

    const order = await Order.create({
      orderNumber: orderNum,
      invoiceNumber: `INV-${orderNum}`,
      userId: user._id,
      customerName: user.name,
      customerEmail: user.email,
      items,
      totalItemCount,
      baseAmount: Math.round(baseAmount * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      cogsAmount: Math.round(cogsAmount * 100) / 100,
      profitAmount: Math.round(profitAmount * 100) / 100,
      totalAmount,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'Cash on Delivery' ? 'Pay on Delivery' : 'Paid',
      status: 'Placed',
      warrantyCode: `WR-${orderNum}-${maxWarranty}M`,
    })

    user.cart = []
    await user.save()

    res.status(201).json({ order: normalizeOrderFinancials(order) })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to place order' })
  }
})

// GET /api/orders/my (Customer's orders)
router.get('/my', protect, customerOnly, async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 })
    res.json({ orders: orders.map(normalizeOrderFinancials) })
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
    res.json({ order: normalizeOrderFinancials(order) })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch order details' })
  }
})

// POST /api/orders/my/:id/return (Customer initiates return on an order)
router.post('/my/:id/return', protect, customerOnly, async (req, res) => {
  try {
    const { id } = req.params
    const { reason = 'Customer requested return' } = req.body
    const order = await Order.findOne({
      userId: req.user._id,
      $or: [{ orderNumber: id }, ...(id.match(/^[0-9a-fA-F]{24}$/) ? [{ _id: id }] : [])],
    })
    if (!order) return res.status(404).json({ message: 'Order not found' })
    if (order.status === 'Returned') {
      return res.status(400).json({ message: 'Return already requested for this order' })
    }
    if (order.status !== 'Delivered') {
      return res.status(400).json({
        message: 'Return can only be requested after the order is delivered.',
      })
    }

    const ret = await ensureReturnForOrder(order, reason.trim())
    order.status = 'Returned'
    await order.save()

    res.status(201).json({ order: normalizeOrderFinancials(order), returnRecord: ret })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to request return' })
  }
})

// GET /api/orders/admin/all (Admin: all orders)
router.get('/admin/all', protect, adminOnly, async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 })
    res.json({ orders: orders.map(normalizeOrderFinancials) })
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

    if (status === 'Returned') {
      await ensureReturnForOrder(order, 'Marked Returned by Admin')
    }
    res.json({ order: normalizeOrderFinancials(order) })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update status' })
  }
})

// PATCH /api/orders/admin/:id/payment-status (Admin: update payment status)
router.patch('/admin/:id/payment-status', protect, adminOnly, async (req, res) => {
  try {
    const { paymentStatus } = req.body
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus },
      { new: true, runValidators: true }
    )
    if (!order) return res.status(404).json({ message: 'Order not found' })
    res.json({ order: normalizeOrderFinancials(order) })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update payment status' })
  }
})

export default router
