const express = require('express');
const router = express.Router();

// Cart is handled on frontend, but you can add endpoints if needed
router.get('/', (req, res) => {
  res.json({ message: 'Cart endpoints - implement as needed' });
});

module.exports = router;