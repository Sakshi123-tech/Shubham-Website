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
    sku: { type: String, unique: true, sparse: true, trim: true, uppercase: true },
    slug: { type: String, unique: true, sparse: true },
    name: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['kids_ergonomic', 'pro_rain', 'normal_bottle'],
      required: true,
    },
    price: { type: Number, required: true, min: 0 },
    cogs: { type: Number, min: 0 },
    taxRate: { type: Number, min: 0, default: 18 },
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

const CATEGORY_PREFIX = {
  kids_ergonomic: 'SC-KID',
  pro_rain: 'SC-PRO',
  normal_bottle: 'SC-BOT',
}

productSchema.pre('save', function (next) {
  if (!this.sku) {
    const prefix = CATEGORY_PREFIX[this.category] || 'SC-BAG'
    const suffix = this._id.toString().slice(-4).toUpperCase()
    this.sku = `${prefix}-${suffix}`
  }
  if (this.cogs === undefined || this.cogs === null) {
    const rate = this.taxRate ?? 18
    const basePrice = this.price / (1 + rate / 100)
    this.cogs = Math.round(basePrice * 0.55)
  }
  next()
})

export default mongoose.model('Product', productSchema)
