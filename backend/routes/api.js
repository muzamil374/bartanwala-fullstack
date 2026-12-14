const express = require('express');
const jwt = require('jsonwebtoken');
const Product = require('../models/Product');
const Settings = require('../models/Settings');
const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

// Admin Login
router.post('/login', (req, res) => {
  const { password } = req.body;
  if (password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Incorrect password' });
  }
  const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ token });
});

// Public: Get Products & Shop Settings
router.get('/storefront', async (req, res) => {
  const products = await Product.find().sort({ order: 1, createdAt: 1 });
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  res.json({ products, settings });
});

// Admin: Create Product with Image
router.post('/products', auth, upload.single('image'), async (req, res) => {
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : req.body.imageUrl || '';
  const product = await Product.create({
    name: req.body.name,
    description: req.body.description,
    price: Number(req.body.price),
    category: req.body.category || 'Crockery',
    roomColor: req.body.roomColor || '#0b2a22',
    inStock: req.body.inStock !== 'false',
    imageUrl
  });
  res.status(201).json(product);
});

// Admin: Update Product
router.put('/products/:id', auth, upload.single('image'), async (req, res) => {
  const updates = { ...req.body };
  if (updates.price) updates.price = Number(updates.price);
  if (updates.inStock !== undefined) updates.inStock = updates.inStock === 'true' || updates.inStock === true;
  if (req.file) updates.imageUrl = `/uploads/${req.file.filename}`;

  const updated = await Product.findByIdAndUpdate(req.params.id, updates, { new: true });
  res.json(updated);
});

// Admin: Delete Product
router.delete('/products/:id', auth, async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

// Admin: Update Shop Settings
router.put('/settings', auth, async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = new Settings();
  Object.assign(settings, req.body);
  await settings.save();
  res.json(settings);
});

module.exports = router;