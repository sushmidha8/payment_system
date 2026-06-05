const express = require('express');
const router = express.Router();
const { register, login, setup2FA, verify2FA } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.post('/setup-2fa', authMiddleware, setup2FA);
router.post('/verify-2fa', authMiddleware, verify2FA);

module.exports = router;
