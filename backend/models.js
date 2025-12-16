const mongoose = require('mongoose');

// --- User Schema ---
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['ADMIN', 'CUSTOMER'], default: 'CUSTOMER' },
  points: { type: Number, default: 0 },
  address: String,
  phone: String,
}, { timestamps: true });

// --- Product Schema ---
const reviewSchema = new mongoose.Schema({
  userId: String,
  userName: String,
  rating: Number,
  comment: String,
  date: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  category: { type: String, required: true },
  image: String,
  stock: { type: Number, default: 0 },
  reviews: [reviewSchema],
  rating: { type: Number, default: 0 }
}, { timestamps: true });

// --- Order Schema ---
const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    id: String,
    name: String,
    price: Number,
    quantity: Number,
    image: String
  }],
  total: Number,
  discount: Number,
  finalTotal: Number,
  status: { type: String, enum: ['Processing', 'Ready', 'Shipped', 'Delivered', 'Cancelled'], default: 'Processing' },
  paymentMethod: String,
  shippingAddress: String,
}, { timestamps: true });

// --- Coupon Schema ---
const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  discountType: { type: String, enum: ['PERCENT', 'FIXED'], required: true },
  value: { type: Number, required: true }
});

module.exports = {
  User: mongoose.model('User', userSchema),
  Product: mongoose.model('Product', productSchema),
  Order: mongoose.model('Order', orderSchema),
  Coupon: mongoose.model('Coupon', couponSchema)
};