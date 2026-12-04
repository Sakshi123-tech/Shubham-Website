import express from 'express'
import bcrypt from 'bcryptjs'
import User from '../models/User.js'
import { customerOnly, protect, signToken } from '../middleware/auth.js'

const router = express.Router()

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    city: user.city,
    role: user.role,
    addresses: user.addresses || [],
    wishlist: user.wishlist || [],
    cart: user.cart || [],
    createdAt: user.createdAt,
  }
}

// POST /api/auth/register (Customer Registration)
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' })
    }
    const normalizedEmail = email.toLowerCase().trim()
    const exists = await User.findOne({ email: normalizedEmail })
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists' })
    }

    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12
    const passwordHash = await bcrypt.hash(password, saltRounds)
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      phone: phone?.trim() || '',
      passwordHash,
      role: 'user',
    })

    const token = signToken(user)
    res.status(201).json({ token, user: sanitizeUser(user) })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Registration failed' })
  }
})

// POST /api/auth/login (Customer Login)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' })
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() })
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return res.status(401).json({ message: 'Invalid email or password' })
    }
    const token = signToken(user)
    res.json({ token, user: sanitizeUser(user) })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Login failed' })
  }
})

// POST /api/auth/admin/login (Seeded Admin Login Gate)
router.post('/admin/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: 'Admin email and password are required' })
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() })
    if (!user) {
      return res.status(401).json({ message: 'Invalid admin credentials' })
    }
    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return res.status(401).json({ message: 'Invalid admin credentials' })
    }
    if (user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied: admin privileges required' })
    }
    const token = signToken(user)
    res.json({ token, user: sanitizeUser(user) })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Admin login failed' })
  }
})

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: sanitizeUser(req.user) })
})

// PUT /api/auth/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, email, phone } = req.body
    const user = await User.findById(req.user._id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    if (name) user.name = name.trim()
    if (email) user.email = email.toLowerCase().trim()
    if (phone !== undefined) user.phone = phone.trim()

    await user.save()
    res.json({ user: sanitizeUser(user) })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update profile' })
  }
})

// POST /api/auth/addresses
router.post('/addresses', protect, customerOnly, async (req, res) => {
  try {
    const { label, fullName, phone, street, city, pincode, isDefault } = req.body
    const user = await User.findById(req.user._id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    const shouldBeDefault = isDefault || user.addresses.length === 0
    if (shouldBeDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false
      })
    }
    user.addresses.push({
      label: label || 'Home',
      fullName: fullName || user.name,
      phone: phone || user.phone,
      street,
      city,
      pincode,
      isDefault: shouldBeDefault,
    })
    await user.save()
    res.status(201).json({ addresses: user.addresses })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to add address' })
  }
})

// PATCH /api/auth/addresses/:addrId/default
router.patch('/addresses/:addrId/default', protect, customerOnly, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.addresses.forEach((a) => {
      a.isDefault = a._id.toString() === req.params.addrId
    })
    await user.save()
    res.json({ addresses: user.addresses })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to update default address' })
  }
})

// DELETE /api/auth/addresses/:addrId
router.delete('/addresses/:addrId', protect, customerOnly, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
    if (!user) return res.status(404).json({ message: 'User not found' })

    user.addresses = user.addresses.filter((a) => a._id.toString() !== req.params.addrId)
    await user.save()
    res.json({ addresses: user.addresses })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Failed to delete address' })
  }
})

export default router
