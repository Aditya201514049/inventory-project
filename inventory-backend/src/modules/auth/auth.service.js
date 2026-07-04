const User = require('../user/user.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const generateToken = require('../../utils/generateToken');

const register = async (data) => {
  const { name, email, mobile, password } = data;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError('Email is already registered', 409);

  const user = await User.create({ name, email, mobile, password });

  const token = generateToken({ id: user._id });
  return { user, token };
};

const login = async (data) => {
  const { email, password } = data;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) throw new AppError(messages.INVALID_CREDENTIALS, 401);

  const matched = await user.comparePassword(password);
  if (!matched) throw new AppError(messages.INVALID_CREDENTIALS, 401);

  if (user.status !== 'ACTIVE') {
    throw new AppError('Your account is inactive. Please contact support.', 401);
  }

  const token = generateToken({ id: user._id });
  user.password = undefined;
  return { user, token };
};

module.exports = { register, login };
