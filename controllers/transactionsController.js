const transactionsService = require('../services/transactionsService');

/**
 * Create a new transaction
 */
const createTransaction = async (transactionData, userId) => {
  return await transactionsService.createTransaction(transactionData, userId);
};

/**
 * Get all transactions for a user
 */
const getTransactions = async (userId, filters) => {
  return await transactionsService.getTransactions(userId, filters);
};

/**
 * Get a single transaction by ID
 */
const getTransactionById = async (transactionId, userId) => {
  return await transactionsService.getTransactionById(transactionId, userId);
};

/**
 * Update a transaction
 */
const updateTransaction = async (transactionId, userId, updateData) => {
  return await transactionsService.updateTransaction(transactionId, userId, updateData);
};

/**
 * Delete a transaction
 */
const deleteTransaction = async (transactionId, userId) => {
  return await transactionsService.deleteTransaction(transactionId, userId);
};

/**
 * Get transaction summary/analytics
 */
const getTransactionSummary = async (userId, filters) => {
  return await transactionsService.getTransactionSummary(userId, filters);
};

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  getTransactionSummary,
};
