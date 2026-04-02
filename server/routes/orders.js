const router = require('express').Router();
const Order = require('../models/Order');
const auth = require('../middleware/auth');

// POST /api/orders - customer places order (public)
router.post('/', async (req, res) => {
  try {
    const { table_number, items, note } = req.body;
    const total_price = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const order = await Order.create({ table_number, items, total_price, note });
    await order.populate('items.menu');

    // Emit to kitchen and admin rooms
    const io = req.app.get('io');
    io.to('kitchen').emit('new_order', order);
    io.to('admin').emit('new_order', order);
    // Emit to customer's table room
    io.to(`table_${table_number}`).emit('order_update', order);

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders - admin/kitchen
router.get('/', auth, async (req, res) => {
  try {
    const { date, table } = req.query;
    const filter = {};
    if (table) filter.table_number = Number(table);
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.createdAt = { $gte: start, $lt: end };
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/table/:number - customer polls their orders
router.get('/table/:number', async (req, res) => {
  try {
    const orders = await Order.find({
      table_number: Number(req.params.number),
      status: { $ne: 'served' }
    }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/orders/:id/status - kitchen/admin
router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    const io = req.app.get('io');
    io.to('kitchen').emit('order_updated', order);
    io.to('admin').emit('order_updated', order);
    io.to(`table_${order.table_number}`).emit('order_update', order);

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/orders/report/daily - admin
router.get('/report/daily', auth, async (req, res) => {
  try {
    const { date } = req.query;
    const start = date ? new Date(date) : new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);

    const orders = await Order.find({ createdAt: { $gte: start, $lt: end } });
    const total = orders.reduce((sum, o) => sum + o.total_price, 0);
    res.json({ date: start, count: orders.length, total_revenue: total, orders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
