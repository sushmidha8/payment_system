const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const FraudAlert = sequelize.define('FraudAlert', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  transaction_id: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  reason: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  severity: {
    type: DataTypes.ENUM('low', 'medium', 'high'),
    defaultValue: 'low',
  },
  is_resolved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

module.exports = FraudAlert;
