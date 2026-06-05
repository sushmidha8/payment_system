const User = require('./User');
const Wallet = require('./Wallet');
const Transaction = require('./Transaction');
const FraudAlert = require('./FraudAlert');

// User <-> Wallet (One-to-One)
User.hasOne(Wallet, { foreignKey: 'user_id' });
Wallet.belongsTo(User, { foreignKey: 'user_id' });

// Transaction associations
Transaction.belongsTo(Wallet, { as: 'Sender', foreignKey: 'sender_wallet_id' });
Transaction.belongsTo(Wallet, { as: 'Receiver', foreignKey: 'receiver_wallet_id' });

// Transaction <-> FraudAlert
Transaction.hasMany(FraudAlert, { foreignKey: 'transaction_id' });
FraudAlert.belongsTo(Transaction, { foreignKey: 'transaction_id' });

module.exports = {
  User,
  Wallet,
  Transaction,
  FraudAlert,
};
