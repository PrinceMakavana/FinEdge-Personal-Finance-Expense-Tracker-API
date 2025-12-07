const Transaction = require('../models/transactionModel');
const AppError = require('../utils/AppError');
const { Op } = require('sequelize');

/**
 * Create a new transaction
 */
const createTransaction = async (transactionData, userId) => {
  const { type, category, amount, date } = transactionData;

  const newTransaction = await Transaction.create({
    type,
    category,
    amount,
    date: date || new Date(),
    userId,
  });

  return newTransaction;
};

/**
 * Get all transactions for a user with optional filters
 */
const getTransactions = async (userId, filters = {}) => {
  const { type, category, startDate, endDate, limit, offset } = filters;

  const whereClause = { userId };

  // Apply filters
  if (type) {
    whereClause.type = type;
  }

  if (category) {
    whereClause.category = category;
  }

  if (startDate || endDate) {
    whereClause.date = {};
    if (startDate) {
      whereClause.date[Op.gte] = startDate;
    }
    if (endDate) {
      whereClause.date[Op.lte] = endDate;
    }
  }

  const transactions = await Transaction.findAll({
    where: whereClause,
    limit: limit ? parseInt(limit) : undefined,
    offset: offset ? parseInt(offset) : undefined,
    order: [['date', 'DESC'], ['createdAt', 'DESC']],
  });

  return transactions;
};

/**
 * Get a single transaction by ID
 */
const getTransactionById = async (transactionId, userId) => {
  const transaction = await Transaction.findOne({
    where: { id: transactionId, userId },
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  return transaction;
};

/**
 * Update a transaction
 */
const updateTransaction = async (transactionId, userId, updateData) => {
  const transaction = await Transaction.findOne({
    where: { id: transactionId, userId },
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  // Update only allowed fields
  const allowedFields = ['type', 'category', 'amount', 'date'];
  allowedFields.forEach((field) => {
    if (updateData[field] !== undefined) {
      transaction[field] = updateData[field];
    }
  });

  await transaction.save();

  return transaction;
};

/**
 * Delete a transaction
 */
const deleteTransaction = async (transactionId, userId) => {
  const transaction = await Transaction.findOne({
    where: { id: transactionId, userId },
  });

  if (!transaction) {
    throw new AppError('Transaction not found', 404);
  }

  await transaction.destroy();

  return { message: 'Transaction deleted successfully' };
};

/**
 * Get transaction summary/analytics
 */
const getTransactionSummary = async (userId, filters = {}) => {
  const { startDate, endDate } = filters;

  const whereClause = { userId };

  if (startDate || endDate) {
    whereClause.date = {};
    if (startDate) {
      whereClause.date[Op.gte] = startDate;
    }
    if (endDate) {
      whereClause.date[Op.lte] = endDate;
    }
  }

  const transactions = await Transaction.findAll({
    where: whereClause,
  });

  // Calculate summary
  const summary = {
    totalIncome: 0,
    totalExpense: 0,
    balance: 0,
    transactionCount: transactions.length,
    categoryBreakdown: {},
  };

  transactions.forEach((transaction) => {
    const amount = parseFloat(transaction.amount);

    if (transaction.type === 'income') {
      summary.totalIncome += amount;
    } else if (transaction.type === 'expense') {
      summary.totalExpense += amount;
    }

    // Category breakdown
    if (!summary.categoryBreakdown[transaction.category]) {
      summary.categoryBreakdown[transaction.category] = {
        income: 0,
        expense: 0,
      };
    }

    if (transaction.type === 'income') {
      summary.categoryBreakdown[transaction.category].income += amount;
    } else {
      summary.categoryBreakdown[transaction.category].expense += amount;
    }
  });

  summary.balance = summary.totalIncome - summary.totalExpense;

  return summary;
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary,
};
