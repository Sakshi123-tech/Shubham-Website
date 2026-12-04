import mongoose from 'mongoose'

const variantImageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    stockLabel: { type: String, default: 'Studio View' },
  },
  { _id: false }
)

const colorVariantSchema = new mongoose.Schema(
  {
    colorName: { type: String, required: true },
    colorHex: { type: String, required: true, default: '#1A1A1A' },
    images: [variantImageSchema],
  },
  { _id: false }
)

const productSchema = new mongoose.Schema(
  {
    slug: { type: String, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['kids_ergonomic', 'pro_rain', 'normal_bottle'],
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    featured: { type: Boolean, default: false },
    rating: { type: Number, default: 4.8 },
    reviewCount: { type: Number, default: 0 },
    capacity: { type: String, default: '22L' },
    dimensions: { type: String, default: '44 × 30 × 15 cm' },
    weight: { type: String, default: '760 g' },
    ageGroup: { type: String, default: '' },
    weightDistribution: { type: String, default: '' },
    laptopFit: { type: String, default: '' },
    rainCoverSpec: { type: String, default: '' },
    bottleLockSpec: { type: String, default: '' },
    signatureBadge: { type: String, required: true },
    extraZip: { type: String, required: true },
    warrantyMonths: { type: Number, required: true, default: 24 },
    replacementDays: { type: Number, required: true, default: 15 },
    description: { type: String, default: '' },
    highlights: [{ type: String }],
    variants: [colorVariantSchema],
  },
  { timestamps: true }
)

export default mongoose.model('Product', productSchema)
