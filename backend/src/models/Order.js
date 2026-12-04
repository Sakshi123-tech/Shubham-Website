import mongoose from 'mongoose'

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    colorName: { type: String, default: 'Default' },
    price: { type: Number, required: true },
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
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    items: [orderItemSchema],
    totalAmount: { type: Number, required: true },
    shippingAddress: { type: String, required: true },
    paymentMethod: {
      type: String,
      enum: ['UPI', 'Card', 'Cash on Delivery'],
      default: 'UPI',
    },
    paymentStatus: { type: String, default: 'Paid' },
    status: {
      type: String,
      enum: ['Placed', 'Packed', 'Shipped', 'Delivered'],
      default: 'Placed',
    },
    warrantyCode: { type: String, required: true },
  },
  { timestamps: true }
)

export default mongoose.model('Order', orderSchema)
