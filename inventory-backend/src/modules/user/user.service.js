const User = require('./user.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');

const getProfile = async (userId) => {
  const user = await User.findById(userId).select('-password');
  if (!user) throw new AppError(messages.NOT_FOUND, 404);
  return user;
};

const updateProfile = async (userId, data) => {
  const update = {};
  if (data.name !== undefined) update.name = data.name;
  if (data.mobile !== undefined) update.mobile = data.mobile;

  const user = await User.findByIdAndUpdate(userId, update, {
    new: true,
    runValidators: true,
  }).select('-password');

  if (!user) throw new AppError(messages.NOT_FOUND, 404);
  return user;
};

module.exports = { getProfile, updateProfile };
