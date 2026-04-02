const mongoose = require('mongoose');
const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const menuSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  price: { type: Number, required: true },
  image: { type: String, default: '' },
  category: { type: String, default: 'อาหาร' },
  available: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Menu', menuSchema);
