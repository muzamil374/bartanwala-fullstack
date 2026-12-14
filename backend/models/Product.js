const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, default: 'Crockery' }, // Crockery, Appliances, Cookware
  roomColor: { type: String, default: '#0b2a22' },
  imageUrl: { type: String, default: '' },
  inStock: { type: Boolean, default: true },
  order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);