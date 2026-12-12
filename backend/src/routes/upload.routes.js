import express from 'express'
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { adminOnly, protect } from '../middleware/auth.js'
import { buildSafeFilename, uploadBagImages } from '../middleware/upload.js'

const router = express.Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const localUploadDir = path.resolve(__dirname, '../../uploads/bags')

function hasCloudinaryConfig() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  )
}

export async function uploadBufferToCloudinary(buffer, mimetype, originalname) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET

  const timestamp = Math.floor(Date.now() / 1000)
  const folder = 'shubham-carry/bags'
  const signString = `folder=${folder}&timestamp=${timestamp}${apiSecret}`
  const signature = crypto.createHash('sha1').update(signString).digest('hex')

  const formData = new FormData()
  const blob = new Blob([buffer], { type: mimetype || 'image/jpeg' })
  formData.append('file', blob, originalname || 'bag-image.jpg')
  formData.append('api_key', apiKey)
  formData.append('timestamp', String(timestamp))
  formData.append('folder', folder)
  formData.append('signature', signature)

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: 'POST',
    body: formData,
  })
  const data = await res.json()
  if (!res.ok || !data.secure_url) {
    throw new Error(data.error?.message || 'Cloudinary upload failed')
  }
  return data.secure_url
}

function saveBufferLocally(buffer, originalname) {
  fs.mkdirSync(localUploadDir, { recursive: true })
  const filename = buildSafeFilename(originalname)
  fs.writeFileSync(path.join(localUploadDir, filename), buffer)
  return `/uploads/bags/${filename}`
}

// POST /api/uploads/bag-images (Admin)
router.post('/bag-images', protect, adminOnly, uploadBagImages.array('images', 10), async (req, res) => {
  try {
    const files = req.files || []
    const stockLabel = req.body.stockLabel || 'Studio View'
    const useCloudinary = hasCloudinaryConfig()

    const uploaded = await Promise.all(
      files.map(async (file) => {
        const url = useCloudinary
          ? await uploadBufferToCloudinary(file.buffer, file.mimetype, file.originalname)
          : saveBufferLocally(file.buffer, file.originalname)
        return { url, stockLabel }
      })
    )

    res.status(201).json({ images: uploaded })
  } catch (err) {
    res.status(500).json({ message: err.message || 'Image upload failed' })
  }
})

export default router
