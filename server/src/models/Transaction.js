const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Transaction = sequelize.define('Transaction', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  sender_wallet_id: {
    type: DataTypes.UUID,
    allowNull: true, // Null for deposits
  },
  receiver_wallet_id: {
    type: DataTypes.UUID,
    allowNull: true, // Null for withdrawals
  },
  amount: {
    type: DataTypes.DECIMAL(20, 2),
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('transfer', 'deposit', 'withdrawal'),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'completed', 'failed', 'flagged'),
    defaultValue: 'completed',
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
});

module.exports = Transaction;
