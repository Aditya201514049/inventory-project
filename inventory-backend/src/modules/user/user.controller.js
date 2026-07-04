const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const userService = require('./user.service');

const getProfile = catchAsync(async (req, res) => {
  const user = await userService.getProfile(req.user._id);
  sendResponse(res, { message: messages.PROFILE_FETCHED, data: user });
});

const updateProfile = catchAsync(async (req, res) => {
  const user = await userService.updateProfile(req.user._id, req.body);
  sendResponse(res, { message: messages.PROFILE_UPDATED, data: user });
});

module.exports = { getProfile, updateProfile };
