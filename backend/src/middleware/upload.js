import multer from 'multer'
import path from 'path'

export function buildSafeFilename(originalname) {
  const ext = path.extname(originalname || '') || '.png'
  const base = path
    .basename(originalname || 'bag', ext)
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40)
  return `${base}-${Date.now()}${ext}`
}

function fileFilter(_req, file, cb) {
  if (file.mimetype && file.mimetype.startsWith('image/')) {
    cb(null, true)
  } else {
    cb(new Error('Only image files are allowed'), false)
  }
}

export const uploadBagImages = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 8 * 1024 * 1024 },
})
