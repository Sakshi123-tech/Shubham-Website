import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    sku: { type: String, default: '' },
    name: { type: String, required: true },
    category: { type: String, default: 'normal_bottle' },
    colorName: { type: String, default: 'Default' },
    price: { type: Number, required: true },
    cogsUnit: { type: Number, default: 0 },
    taxRate: { type: Number, default: 18 },
    taxAmount: { type: Number, default: 0 },
    cogsTotal: { type: Number, default: 0 },
    profitAmount: { type: Number, default: 0 },
    quantity: { type: Number, required: true, min: 1 },
    image: { type: String, default: '' },
    warrantyMonths: { type: Number, default: 24 },
    replacementDays: { type: Number, default: 15 },
  },
  { _id: false }
)

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    invoiceNumber: { type: String, default: '' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    items: [orderItemSchema],
    totalItemCount: { type: Number, default: 1 },
    baseAmount: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    cogsAmount: { type: Number, default: 0 },
    profitAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    shippingAddress: { type: String, required: true },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Card', 'Cash on Delivery'],
      default: 'UPI',
    },
    paymentStatus: {
      type: String,
      enum: ['Paid', 'Pay on Delivery', 'Pending', 'Refunded'],
      default: 'Paid',
    },
    status: {
      type: String,
      enum: ['Placed', 'Packed', 'Shipped', 'Delivered', 'Returned'],
      default: 'Placed',
    },
    warrantyCode: { type: String, required: true },
  },
  { timestamps: true }
)

export default mongoose.model('Order', orderSchema)
