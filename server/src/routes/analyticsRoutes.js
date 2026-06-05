const express = require('express');
const router = express.Router();
const { getSpendingTrends } = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/trends', authMiddleware, getSpendingTrends);

module.exports = router;
