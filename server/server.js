require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }
});

app.use(cors());
app.use(express.json());

// Make io accessible in routes
app.set('io', io);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/tables', require('./routes/tables'));

// One-time seed route (remove after use)
app.get('/api/seed', async (req, res) => {
  const bcrypt = require('bcryptjs');
  const User = require('./models/User');
  try {
    const users = [
      { username: 'admin', password: 'admin1234', role: 'admin' },
      { username: 'kitchen', password: 'kitchen1234', role: 'kitchen' },
    ];
    for (const u of users) {
      const exists = await User.findOne({ username: u.username });
      if (!exists) {
        const hashed = await bcrypt.hash(u.password, 10);
        await User.create({ ...u, password: hashed });
      }
    }
    res.json({ message: 'Seed complete' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Socket.io
require('./socket/socketHandler')(io);

// Connect DB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/restaurant')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
