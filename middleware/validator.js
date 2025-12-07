const AppError = require('../utils/AppError');

const validateUser = (req, res, next) => {
  const { name, email, password } = req.body;
  if (req.path === '/signup' && (!name || !email || !password)) {
    return next(new AppError('Name, Email and Password are required', 400));
  }
  if (req.path === '/login' && (!email || !password)) {
    return next(new AppError('Email and Password are required', 400));
  }
  next();
};

const validateTransaction = (req, res, next) => {
  const { type, category, amount, date } = req.body;

  // For POST (create) - all fields except date are required
  if (req.method === 'POST') {
    if (!type || !category || amount === undefined) {
      return next(new AppError('Type, Category, and Amount are required', 400));
    }

    if (!['income', 'expense'].includes(type)) {
      return next(new AppError('Type must be either "income" or "expense"', 400));
    }

    if (isNaN(amount) || parseFloat(amount) < 0) {
      return next(new AppError('Amount must be a positive number', 400));
    }
  }

  // For PATCH (update) - validate only provided fields
  if (req.method === 'PATCH' || req.method === 'PUT') {
    if (type && !['income', 'expense'].includes(type)) {
      return next(new AppError('Type must be either "income" or "expense"', 400));
    }

    if (amount !== undefined && (isNaN(amount) || parseFloat(amount) < 0)) {
      return next(new AppError('Amount must be a positive number', 400));
    }
  }

  // Validate date format if provided
  if (date && isNaN(Date.parse(date))) {
    return next(new AppError('Invalid date format', 400));
  }

  next();
};

module.exports = {
  validateUser,
  validateTransaction,
};
