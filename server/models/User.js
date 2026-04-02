const mongoose = require('mongoose');
const dns = require("dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);
const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'kitchen', 'staff'], default: 'staff' },
  name: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
