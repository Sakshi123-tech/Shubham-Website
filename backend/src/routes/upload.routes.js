import express from 'express'
import { adminOnly, protect } from '../middleware/auth.js'
import { uploadBagImages } from '../middleware/upload.js'

const router = express.Router()

// POST /api/uploads/bag-images (Admin)
router.post('/bag-images', protect, adminOnly, uploadBagImages.array('images', 10), (req, res) => {
  const files = req.files || []
  const stockLabel = req.body.stockLabel || 'Studio View'
  const uploaded = files.map((file) => ({
    url: `/uploads/bags/${file.filename}`,
    stockLabel,
  }))
  res.status(201).json({ images: uploaded })
})

export default router
