const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  shopName: { type: String, default: 'Bartanwala' },
  tagline: { type: String, default: 'For the table, and all behind it.' },
  address: { type: String, default: 'Main Market, Heritage Chowk' },
  hours: { type: String, default: '10 am to 8 pm, Monday to Saturday' },
  phoneDisplay: { type: String, default: '+91 98765 43210' },
  whatsappNumber: { type: String, default: '919876543210' },
  marqueeText: {
    type: String,
    default: 'Bone china ✦ Stoneware ✦ Glassware ✦ Cookware ✦ Mixers ✦ Kettles ✦ Cooktops ✦ '
  }
});

module.exports = mongoose.model('Settings', settingsSchema);