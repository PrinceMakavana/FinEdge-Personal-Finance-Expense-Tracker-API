const express = require('express');
const router = express.Router();
const transactionsController = require('../controllers/transactionsController');
const authenticate = require('../middleware/auth');
const { validateTransaction } = require('../middleware/validator');

// All transaction routes require authentication
router.use(authenticate);

/**
 * POST /transactions
 * Create a new transaction
 */
router.post('/', validateTransaction, async (req, res, next) => {
  try {
    const transaction = await transactionsController.createTransaction(
      req.body,
      req.user.id
    );
    res.status(201).json({
      status: 'success',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /transactions
 * Get all transactions for the authenticated user
 * Query params: type, category, startDate, endDate, limit, offset
 */
router.get('/', async (req, res, next) => {
  try {
    const filters = {
      type: req.query.type,
      category: req.query.category,
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      limit: req.query.limit,
      offset: req.query.offset,
    };

    const transactions = await transactionsController.getTransactions(
      req.user.id,
      filters
    );

    res.status(200).json({
      status: 'success',
      results: transactions.length,
      data: transactions,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /transactions/summary
 * Get transaction summary/analytics for the authenticated user
 * Query params: startDate, endDate
 */
router.get('/summary', async (req, res, next) => {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
    };

    const summary = await transactionsController.getTransactionSummary(
      req.user.id,
      filters
    );

    res.status(200).json({
      status: 'success',
      data: summary,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /transactions/:id
 * Get a single transaction by ID
 */
router.get('/:id', async (req, res, next) => {
  try {
    const transaction = await transactionsController.getTransactionById(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      status: 'success',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /transactions/:id
 * Update a transaction
 */
router.patch('/:id', validateTransaction, async (req, res, next) => {
  try {
    const transaction = await transactionsController.updateTransaction(
      req.params.id,
      req.user.id,
      req.body
    );

    res.status(200).json({
      status: 'success',
      data: transaction,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /transactions/:id
 * Delete a transaction
 */
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await transactionsController.deleteTransaction(
      req.params.id,
      req.user.id
    );

    res.status(200).json({
      status: 'success',
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
