const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const customerService = require('./customer.service');

const createCustomer = catchAsync(async (req, res) => {
  const customer = await customerService.createCustomer(req.user._id, req.body);
  sendResponse(res, { statusCode: 201, message: messages.CREATED, data: customer });
});

const getCustomersByShop = catchAsync(async (req, res) => {
  const customers = await customerService.getCustomersByShop(
    req.user._id,
    req.params.shopId,
    req.query
  );
  sendResponse(res, { message: messages.FETCHED, data: customers });
});

const getCustomer = catchAsync(async (req, res) => {
  const customer = await customerService.getCustomer(req.user._id, req.params.id);
  sendResponse(res, { message: messages.FETCHED, data: customer });
});

const updateCustomer = catchAsync(async (req, res) => {
  const customer = await customerService.updateCustomer(req.user._id, req.params.id, req.body);
  sendResponse(res, { message: messages.UPDATED, data: customer });
});

const deleteCustomer = catchAsync(async (req, res) => {
  const customer = await customerService.deleteCustomer(req.user._id, req.params.id);
  sendResponse(res, { message: 'Customer deactivated successfully', data: customer });
});

module.exports = {
  createCustomer,
  getCustomersByShop,
  getCustomer,
  updateCustomer,
  deleteCustomer,
};
