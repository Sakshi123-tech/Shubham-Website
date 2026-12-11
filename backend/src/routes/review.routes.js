import express from 'express'
import Review from '../models/Review.js'
import Product from '../models/Product.js'
import Order from '../models/Order.js'
import { adminOnly, customerOnly, protect } from '../middleware/auth.js'

const router = express.Router()

async function recalculateProductRating(productId) {
  const revs = await Review.find({ productId })
  const count = revs.length
  const avg =
    count > 0 ? Number((revs.reduce((s, r) => s + r.rating, 0) / count).toFixed(1)) : 4.8
  await Product.findByIdAndUpdate(productId, { rating: avg, reviewCount: count })
}

// GET /api/reviews (Public summary list)
router.get('/', async (_req, res) => {
  try {
    const reviews = await Review.find().sort({ createdAt: -1 })
    res.json({ reviews })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch reviews' })
  }
})

// GET /api/reviews/product/:productId
router.get('/product/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ productId: req.params.productId }).sort({
      createdAt: -1,
    })
    res.json({ reviews })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch product reviews' })
  }
})

// GET /api/reviews/can-review/:productId (Only true if user purchased & order is Delivered)
router.get('/can-review/:productId', protect, customerOnly, async (req, res) => {
  try {
    const deliveredOrder = await Order.findOne({
      userId: req.user._id,
      status: 'Delivered',
      'items.productId': req.params.productId,
    })
    res.json({ canReview: Boolean(deliveredOrder) })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to check review eligibility' })
  }
})

// POST /api/reviews (Authenticated customer — only after purchase & Delivered)
router.post('/', protect, customerOnly, async (req, res) => {
  try {
    const { productId, rating, comment } = req.body
    if (!productId || !rating || !comment?.trim()) {
      return res.status(400).json({ message: 'Product, rating, and comment are required' })
    }
    const deliveredOrder = await Order.findOne({
      userId: req.user._id,
      status: 'Delivered',
      'items.productId': productId,
    })
    if (!deliveredOrder) {
      return res.status(403).json({
        message: 'You can write a review only after purchasing and receiving delivery of this bag.',
      })
    }
    const review = await Review.create({
      productId,
      userId: req.user._id,
      userName: req.user.name,
      orderNumber: deliveredOrder.orderNumber || '',
      rating: Number(rating),
      comment: comment.trim(),
      verified: true,
    })
    await recalculateProductRating(productId)
    res.status(201).json({ review })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to submit review' })
  }
})

// GET /api/reviews/admin/all (Admin)
router.get('/admin/all', protect, adminOnly, async (_req, res) => {
  try {
    const reviews = await Review.find().populate('productId', 'name').sort({ createdAt: -1 })
    const formatted = reviews.map((r) => ({
      id: r._id,
      productId: r.productId?._id,
      productName: r.productId?.name || 'Bag',
      userName: r.userName,
      orderNumber: r.orderNumber || '',
      rating: r.rating,
      comment: r.comment,
      date: r.createdAt.toISOString().slice(0, 10),
    }))
    res.json({ reviews: formatted })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to load reviews' })
  }
})

// DELETE /api/reviews/admin/:id (Admin)
router.delete('/admin/:id', protect, adminOnly, async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id)
    if (!review) return res.status(404).json({ message: 'Review not found' })
    await recalculateProductRating(review.productId)
    res.json({ message: 'Review deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete review' })
  }
})

export default router
