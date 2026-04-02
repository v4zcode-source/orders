const mongoose = require('mongoose');
const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const orderItemSchema = new mongoose.Schema({
  menu: { type: mongoose.Schema.Types.ObjectId, ref: 'Menu', required: true },
  name: String,
  price: Number,
  quantity: { type: Number, required: true, min: 1 }
});

const orderSchema = new mongoose.Schema({
  table_number: { type: Number, required: true, min: 1, max: 20 },
  items: [orderItemSchema],
  total_price: { type: Number, required: true },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'cooking', 'served'],
    default: 'pending'
  },
  note: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
