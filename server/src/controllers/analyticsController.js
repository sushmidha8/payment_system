const { Transaction, Wallet } = require('../models');
const { Op } = require('sequelize');
const sequelize = require('../config/database');

const getSpendingTrends = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({ where: { user_id: req.user.id } });
    
    // Last 7 days spending
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const trends = await Transaction.findAll({
      where: {
        sender_wallet_id: wallet.id,
        created_at: { [Op.gte]: sevenDaysAgo },
        type: 'transfer'
      },
      attributes: [
        [sequelize.fn('date', sequelize.col('created_at')), 'date'],
        [sequelize.fn('sum', sequelize.col('amount')), 'total']
      ],
      group: ['date'],
      order: [['date', 'ASC']]
    });

    res.json(trends);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = { getSpendingTrends };
