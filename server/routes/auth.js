const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

// POST /api/auth/register - admin สมัครเอง
router.post('/register', async (req, res) => {
  try {
    const { username, password, name } = req.body;
    if (!username || !password) return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบ' });

    const exists = await User.findOne({ username });
    if (exists) return res.status(400).json({ message: 'ชื่อผู้ใช้นี้มีอยู่แล้ว' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hashed, name: name || username, role: 'admin' });
    res.status(201).json({ message: 'สมัครสมาชิกสำเร็จ', id: user._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });

    const token = jwt.sign(
      { id: user._id, role: user.role, name: user.name },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '8h' }
    );
    res.json({ token, role: user.role, username: user.username, name: user.name });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/users - admin สร้าง kitchen/staff
router.post('/users', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'เฉพาะ Admin เท่านั้น' });
    const { username, password, name, role } = req.body;
    if (!username || !password || !role) return res.status(400).json({ message: 'กรุณากรอกข้อมูลให้ครบ' });
    if (!['kitchen', 'staff'].includes(role)) return res.status(400).json({ message: 'Role ไม่ถูกต้อง' });

    const exists = await User.findOne({ username });
    if (exists) return res.status(400).json({ message: 'ชื่อผู้ใช้นี้มีอยู่แล้ว' });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ username, password: hashed, name: name || username, role });
    res.status(201).json({ message: 'สร้างบัญชีสำเร็จ', id: user._id, username: user.username, role: user.role });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/users - admin ดูรายชื่อ users ทั้งหมด
router.get('/users', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'เฉพาะ Admin เท่านั้น' });
    const users = await User.find({ role: { $in: ['kitchen', 'staff'] } }).select('-password').sort({ role: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/auth/users/:id - admin ลบ user
router.delete('/users/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'เฉพาะ Admin เท่านั้น' });
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'ลบบัญชีสำเร็จ' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
