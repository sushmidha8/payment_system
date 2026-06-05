const { User, Wallet } = require('../models');
const jwt = require('jsonwebtoken');
const speakeasy = require('speakeasy');
const qrcode = require('qrcode');
const sequelize = require('../config/database');

const register = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({ name, email, password }, { transaction: t });
    
    // Auto-create wallet for new user
    await Wallet.create({ user_id: user.id, balance: 0.00, currency: 'INR' }, { transaction: t });

    await t.commit();

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.status(201).json({ token, user: { id: user.id, name, email } });
  } catch (err) {
    await t.rollback();
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email } });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (user.is_two_factor_enabled) {
      return res.status(200).json({ 
        requires2FA: true, 
        tempToken: jwt.sign({ id: user.id, partialAuth: true }, process.env.JWT_SECRET, { expiresIn: '10m' }) 
      });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const setup2FA = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    const secret = speakeasy.generateSecret({ name: `FinTechWallet (${user.email})` });
    
    user.two_factor_secret = secret.base32;
    await user.save();

    const dataUrl = await qrcode.toDataURL(secret.otpauth_url);
    res.json({ secret: secret.base32, qrCode: dataUrl });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const verify2FA = async (req, res) => {
  try {
    const { token } = req.body;
    const user = await User.findByPk(req.user.id);

    const verified = speakeasy.totp.verify({
      secret: user.two_factor_secret,
      encoding: 'base32',
      token
    });

    if (verified) {
      user.is_two_factor_enabled = true;
      await user.save();
      const authToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
      res.json({ success: true, token: authToken });
    } else {
      res.status(400).json({ success: false, message: 'Invalid 2FA token' });
    }
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { register, login, setup2FA, verify2FA };
