const { User, Wallet, Transaction, FraudAlert } = require('../models');
const sequelize = require('../config/database');
const { Op } = require('sequelize');

const getBalance = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ where: { user_id: req.user.id } });
    res.json(wallet);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const transfer = async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { receiverEmail, amount, description } = req.body;
    const senderId = req.user.id;

    if (amount <= 0) return res.status(400).json({ message: 'Invalid amount' });

    const senderWallet = await Wallet.findOne({ where: { user_id: senderId } }, { transaction: t });
    const receiverUser = await User.findOne({ where: { email: receiverEmail } }, { transaction: t });

    if (!receiverUser) return res.status(404).json({ message: 'Receiver not found' });
    if (receiverUser.id === senderId) return res.status(400).json({ message: 'Cannot send to self' });

    const receiverWallet = await Wallet.findOne({ where: { user_id: receiverUser.id } }, { transaction: t });

    if (parseFloat(senderWallet.balance) < parseFloat(amount)) {
      return res.status(400).json({ message: 'Insufficient balance' });
    }

    // --- Simple Fraud Detection ---
    let status = 'completed';
    let isFlagged = false;
    let fraudReason = '';

    if (parseFloat(amount) > 50000) {
      isFlagged = true;
      fraudReason = 'High value transaction';
      status = 'flagged';
    }

    // Check for velocity (3+ transactions in 1 minute)
    const recentTransactions = await Transaction.count({
      where: {
        sender_wallet_id: senderWallet.id,
        created_at: { [Op.gt]: new Date(Date.now() - 60000) }
      }
    }, { transaction: t });

    if (recentTransactions >= 3) {
      isFlagged = true;
      fraudReason = 'High frequency transactions (Velocity check)';
      status = 'flagged';
    }
    // ------------------------------

    // Execute transfer if not flagged or even if flagged (depending on policy, here we log it)
    senderWallet.balance = parseFloat(senderWallet.balance) - parseFloat(amount);
    receiverWallet.balance = parseFloat(receiverWallet.balance) + parseFloat(amount);

    await senderWallet.save({ transaction: t });
    await receiverWallet.save({ transaction: t });

    const transaction = await Transaction.create({
      sender_wallet_id: senderWallet.id,
      receiver_wallet_id: receiverWallet.id,
      amount,
      type: 'transfer',
      status,
      description
    }, { transaction: t });

    if (isFlagged) {
      await FraudAlert.create({
        transaction_id: transaction.id,
        reason: fraudReason,
        severity: parseFloat(amount) > 100000 ? 'high' : 'medium'
      }, { transaction: t });
    }

    await t.commit();
    res.json({ message: status === 'flagged' ? 'Transaction flagged for review' : 'Transfer successful', transaction });
  } catch (err) {
    if (t) await t.rollback();
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const deposit = async (req, res) => {
  try {
    const { amount } = req.body;
    const wallet = await Wallet.findOne({ where: { user_id: req.user.id } });

    wallet.balance = parseFloat(wallet.balance) + parseFloat(amount);
    await wallet.save();

    const transaction = await Transaction.create({
      receiver_wallet_id: wallet.id,
      amount,
      type: 'deposit',
      status: 'completed',
      description: 'Wallet Top-up'
    });

    res.json({ message: 'Deposit successful', balance: wallet.balance, transaction });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

const getHistory = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ where: { user_id: req.user.id } });
    const transactions = await Transaction.findAll({
      where: {
        [Op.or]: [
          { sender_wallet_id: wallet.id },
          { receiver_wallet_id: wallet.id }
        ]
      },
      order: [['created_at', 'DESC']],
      include: [
        { model: Wallet, as: 'Sender', include: [{ model: User, attributes: ['name', 'email'] }] },
        { model: Wallet, as: 'Receiver', include: [{ model: User, attributes: ['name', 'email'] }] }
      ]
    });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getBalance, transfer, deposit, getHistory };
