const router = require('express').Router();

// Tables are fixed 1-20, no DB needed
// GET /api/tables
router.get('/', (req, res) => {
  const tables = Array.from({ length: 20 }, (_, i) => ({ number: i + 1 }));
  res.json(tables);
});

module.exports = router;
