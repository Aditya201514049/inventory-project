const env = require('../config/env');
const messages = require('../constants/messages');

const sendErrorResponse = (err, req, res) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || messages.SERVER_ERROR;
  let errorDetails = null;

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = messages.VALIDATION_ERROR;
    errorDetails = Object.values(err.errors).reduce((acc, e) => {
      acc[e.path] = e.message;
      return acc;
    }, {});
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Duplicate key
  if (err.code === 11000) {
    statusCode = 409;
    message = messages.DUPLICATE_KEY;
    const field = Object.keys(err.keyValue)[0];
    errorDetails = { [field]: `${field} already exists` };
  }

  // JSON web token errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = messages.UNAUTHORIZED;
  }

  if (env.isProduction && statusCode === 500) {
    message = messages.SERVER_ERROR;
  }

  const response = {
    success: false,
    message,
  };

  if (errorDetails) response.error = errorDetails;
  else if (!env.isProduction) response.error = { stack: err.stack };

  return res.status(statusCode).json(response);
};

// eslint-disable-next-line no-unused-vars
const errorMiddleware = (err, req, res, next) => {
  sendErrorResponse(err, req, res);
};

module.exports = errorMiddleware;
