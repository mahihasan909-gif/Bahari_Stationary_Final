const express = require('express');
const router = express.Router();
const { User, Product, Order, Coupon } = require('./models');
// Note: In production, add auth middleware (verifyToken) for protected routes

// --- Auth Routes ---
router.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    // In production: Use bcrypt.compare(password, user.password)
    if (user && user.password === password) {
      res.json(user);
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    // In production: Hash password with bcrypt
    const newUser = await User.create({ name, email, password, points: 50 });
    res.status(201).json(newUser);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/users/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Product Routes ---
router.get('/products', async (req, res) => {
  try {
    const products = await Product.find({});
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/products/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/products', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/products/:id', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/products/:id', async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/products/:id/reviews', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if(product) {
       const review = req.body;
       product.reviews.push(review);
       product.rating = product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length;
       await product.save();
       res.status(201).json({ message: 'Review added' });
    } else {
       res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Order Routes ---
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/orders', async (req, res) => {
  try {
    const { userId, items, total, discount, finalTotal, paymentMethod, shippingAddress } = req.body;
    
    // Inventory Check Transaction would go here
    for (const item of items) {
        const product = await Product.findById(item.id);
        if (product.stock < item.quantity) {
             return res.status(400).json({ message: `Insufficient stock for ${product.name}` });
        }
        product.stock -= item.quantity;
        await product.save();
    }

    const order = await Order.create({
      userId, items, total, discount, finalTotal, paymentMethod, shippingAddress
    });
    
    // Add points to user
    const user = await User.findById(userId);
    user.points += Math.floor(finalTotal / 100);
    await user.save();

    res.status(201).json(order);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/orders/:id/status', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (order) {
      order.status = req.body.status;
      await order.save();
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Coupon Routes ---
router.get('/coupons', async (req, res) => {
  try {
    const coupons = await Coupon.find({});
    res.json(coupons);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/coupons', async (req, res) => {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json(coupon);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/coupons/:code', async (req, res) => {
  try {
    await Coupon.findOneAndDelete({ code: req.params.code });
    res.json({ message: 'Coupon removed' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;