const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');
const messages = require('../constants/messages');
const User = require('../modules/user/user.model');

const protect = catchAsync(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new AppError(messages.UNAUTHORIZED, 401));
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.JWT_SECRET);
  } catch (err) {
    return next(new AppError(messages.UNAUTHORIZED, 401));
  }

  const user = await User.findById(decoded.id).select('-password');

  if (!user) {
    return next(new AppError(messages.UNAUTHORIZED, 401));
  }

  if (user.status !== 'ACTIVE') {
    return next(new AppError('Your account is inactive. Please contact support.', 401));
  }

  req.user = user;
  next();
});

module.exports = { protect };
