import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['customer', 'admin'], default: 'customer', required: true },
}, { timestamps: true })

const productSchema = new mongoose.Schema({
  legacyId: { type: Number, index: true, sparse: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  price: { type: Number, required: true, min: 1 },
  stock: { type: Number, required: true, min: 0, default: 10 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  image: { type: String, required: true },
  alt: { type: String, required: true, maxlength: 200 },
}, { timestamps: true })

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true },
  address: { type: String, required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true },
  }],
  total: { type: Number, required: true, min: 1 },
  status: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'processing', 'completed'],
    default: 'pending',
    required: true,
  },
}, { timestamps: true })

const settingSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true },
}, { timestamps: true })

export const User = mongoose.model('User', userSchema)
export const Product = mongoose.model('Product', productSchema)
export const Order = mongoose.model('Order', orderSchema)
export const Setting = mongoose.model('Setting', settingSchema)
