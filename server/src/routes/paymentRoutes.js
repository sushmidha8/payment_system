const express = require('express');
const router = express.Router();
const { getBalance, transfer, deposit, getHistory } = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');

router.get('/balance', authMiddleware, getBalance);
router.post('/transfer', authMiddleware, transfer);
router.post('/deposit', authMiddleware, deposit);
router.get('/history', authMiddleware, getHistory);

module.exports = router;
