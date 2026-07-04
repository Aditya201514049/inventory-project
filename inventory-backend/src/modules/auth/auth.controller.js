const catchAsync = require("../../utils/catchAsync");
const sendResponse = require("../../utils/sendResponse");
const messages = require("../../constants/messages");
const authService = require("./auth.service");

const register = catchAsync(async (req, res) => {
  const { user, token } = await authService.register(req.body);
  sendResponse(res, {
    statusCode: 201,
    message: messages.REGISTER_SUCCESS,
    data: { user, token },
  });
});

const login = catchAsync(async (req, res) => {
  const { user, token } = await authService.login(req.body);

  sendResponse(res, {
    message: messages.LOGIN_SUCCESS,
    data: { user, token },
  });
});

const getMe = catchAsync(async (req, res) => {
  sendResponse(res, {
    message: messages.PROFILE_FETCHED,
    data: req.user,
  });
});

module.exports = { register, login, getMe };
