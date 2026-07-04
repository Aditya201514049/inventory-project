const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const saleService = require('./sale.service');

const createSale = catchAsync(async (req, res) => {
  const sale = await saleService.createSale(req.user._id, req.body);
  sendResponse(res, { statusCode: 201, message: messages.CREATED, data: sale });
});

const getSalesByShop = catchAsync(async (req, res) => {
  const result = await saleService.getSalesByShop(req.user._id, req.params.shopId, req.query);
  sendResponse(res, { message: messages.FETCHED, data: result.data, meta: result.meta });
});

const getSale = catchAsync(async (req, res) => {
  const sale = await saleService.getSale(req.user._id, req.params.id);
  sendResponse(res, { message: messages.FETCHED, data: sale });
});

module.exports = { createSale, getSalesByShop, getSale };
