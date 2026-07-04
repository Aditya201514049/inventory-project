const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const expenseService = require('./expense.service');

const createExpense = catchAsync(async (req, res) => {
  const expense = await expenseService.createExpense(req.user._id, req.body);
  sendResponse(res, { statusCode: 201, message: messages.CREATED, data: expense });
});

const getExpensesByShop = catchAsync(async (req, res) => {
  const result = await expenseService.getExpensesByShop(
    req.user._id,
    req.params.shopId,
    req.query
  );
  sendResponse(res, { message: messages.FETCHED, data: result.data, meta: result.meta });
});

const getExpense = catchAsync(async (req, res) => {
  const expense = await expenseService.getExpense(req.user._id, req.params.id);
  sendResponse(res, { message: messages.FETCHED, data: expense });
});

const updateExpense = catchAsync(async (req, res) => {
  const expense = await expenseService.updateExpense(req.user._id, req.params.id, req.body);
  sendResponse(res, { message: messages.UPDATED, data: expense });
});

const deleteExpense = catchAsync(async (req, res) => {
  const expense = await expenseService.deleteExpense(req.user._id, req.params.id);
  sendResponse(res, { message: messages.DELETED, data: expense });
});

module.exports = {
  createExpense,
  getExpensesByShop,
  getExpense,
  updateExpense,
  deleteExpense,
};
