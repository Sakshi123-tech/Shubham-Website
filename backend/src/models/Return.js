import mongoose from 'mongoose'

const returnSchema = new mongoose.Schema(
  {
    returnNumber: { type: String, required: true, unique: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    orderNumber: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    items: [
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        sku: { type: String, default: '' },
        name: { type: String, required: true },
        colorName: { type: String, default: 'Default' },
        quantity: { type: Number, required: true, min: 1 },
        price: { type: Number, required: true },
      },
    ],
    totalItemCount: { type: Number, default: 1 },
    reason: { type: String, required: true, trim: true },
    refundAmount: { type: Number, required: true, min: 0 },
    taxReversed: { type: Number, default: 0 },
    cogsRecovered: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['Requested', 'Approved', 'Picked Up', 'Refunded', 'Rejected'],
      default: 'Requested',
    },
  },
  { timestamps: true }
)

export default mongoose.model('Return', returnSchema)
