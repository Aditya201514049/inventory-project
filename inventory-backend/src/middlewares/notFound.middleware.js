const AppError = require('../utils/AppError');
const messages = require('../constants/messages');

const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

module.exports = notFound;
