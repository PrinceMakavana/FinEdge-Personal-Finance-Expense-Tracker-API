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

module.exports = {
  validateUser
};
