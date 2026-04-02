// Run once: node seed.js
// Creates default admin and kitchen users
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant');
  
  const users = [
    { username: 'admin', password: 'admin1234', role: 'admin' },
    { username: 'kitchen', password: 'kitchen1234', role: 'kitchen' },
  ];

  for (const u of users) {
    const exists = await User.findOne({ username: u.username });
    if (!exists) {
      const hashed = await bcrypt.hash(u.password, 10);
      await User.create({ ...u, password: hashed });
      console.log(`Created user: ${u.username} (${u.role})`);
    } else {
      console.log(`User already exists: ${u.username}`);
    }
  }

  await mongoose.disconnect();
  console.log('Done!');
}

seed().catch(console.error);
