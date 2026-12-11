import express from 'express'
import mongoose from 'mongoose'
import Product from '../models/Product.js'
import Review from '../models/Review.js'
import { adminOnly, protect } from '../middleware/auth.js'

const router = express.Router()

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const { category, search, availability, maxPrice, color, sort } = req.query
    const filter = {}

    if (category && category !== 'all') {
      filter.category = category
    }
    if (availability === 'in') {
      filter.stock = { $gt: 0 }
    } else if (availability === 'out') {
      filter.stock = 0
    }
    if (maxPrice) {
      filter.price = { $lte: Number(maxPrice) }
    }
    if (color) {
      filter['variants.colorName'] = color
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i')
      filter.$or = [
        { name: regex },
        { description: regex },
        { signatureBadge: regex },
        { extraZip: regex },
      ]
    }

    let sortObj = { featured: -1, createdAt: -1 }
    if (sort === 'price-asc') sortObj = { price: 1 }
    else if (sort === 'price-desc') sortObj = { price: -1 }
    else if (sort === 'newest') sortObj = { createdAt: -1 }
    else if (sort === 'rating') sortObj = { rating: -1 }

    const products = await Product.find(filter).sort(sortObj)
    res.json({ products })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch products' })
  }
})

// GET /api/products/:id (supports Mongo _id or slug)
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id }
    const product = await Product.findOne(query)
    if (!product) return res.status(404).json({ message: 'Bag not found' })

    const reviews = await Review.find({ productId: product._id }).sort({ createdAt: -1 })
    res.json({ product, reviews })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to fetch product' })
  }
})

// POST /api/products (Admin)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const payload = { ...req.body }
    delete payload._id
    delete payload.id
    if (!payload.sku || !String(payload.sku).trim()) {
      delete payload.sku
    }
    if (payload.cogs === '' || payload.cogs === undefined || payload.cogs === null) {
      delete payload.cogs
    } else {
      payload.cogs = Number(payload.cogs)
    }
    if (payload.taxRate === '' || payload.taxRate === undefined || payload.taxRate === null) {
      payload.taxRate = 18
    } else {
      payload.taxRate = Number(payload.taxRate)
    }
    if (!payload.slug && payload.name) {
      payload.slug = `${payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')}-${Date.now().toString().slice(-4)}`
    }
    const created = await Product.create(payload)
    res.status(201).json({ product: created })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to create bag' })
  }
})

// PUT /api/products/:id (Admin)
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id }
    const payload = { ...req.body }
    delete payload._id
    delete payload.id
    if (!payload.sku || !String(payload.sku).trim()) {
      delete payload.sku
    }
    if (payload.cogs === '' || payload.cogs === undefined || payload.cogs === null) {
      const rate = Number(payload.taxRate ?? 18)
      const basePrice = Number(payload.price || 0) / (1 + rate / 100)
      payload.cogs = Math.round(basePrice * 0.55)
    } else {
      payload.cogs = Number(payload.cogs)
    }
    payload.taxRate = Number(payload.taxRate ?? 18)

    const updated = await Product.findOneAndUpdate(query, payload, {
      new: true,
      runValidators: true,
    })
    if (!updated) return res.status(404).json({ message: 'Bag not found' })
    res.json({ product: updated })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update bag' })
  }
})

// PATCH /api/products/:id/stock (Admin)
router.patch('/:id/stock', protect, adminOnly, async (req, res) => {
  try {
    const { delta } = req.body
    const { id } = req.params
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id }
    const product = await Product.findOne(query)
    if (!product) return res.status(404).json({ message: 'Bag not found' })

    product.stock = Math.max(0, product.stock + Number(delta || 0))
    await product.save()
    res.json({ product })
  } catch (err) {
    res.status(400).json({ message: err.message || 'Failed to update stock' })
  }
})

// DELETE /api/products/:id (Admin)
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params
    const query = mongoose.Types.ObjectId.isValid(id) ? { _id: id } : { slug: id }
    const deleted = await Product.findOneAndDelete(query)
    if (!deleted) return res.status(404).json({ message: 'Bag not found' })
    res.json({ message: 'Bag deleted' })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete bag' })
  }
})

export default router
