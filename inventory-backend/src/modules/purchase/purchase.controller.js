const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const purchaseService = require('./purchase.service');

const createPurchase = catchAsync(async (req, res) => {
  const purchase = await purchaseService.createPurchase(req.user._id, req.body);
  sendResponse(res, { statusCode: 201, message: messages.CREATED, data: purchase });
});

const getPurchasesByShop = catchAsync(async (req, res) => {
  const result = await purchaseService.getPurchasesByShop(
    req.user._id,
    req.params.shopId,
    req.query
  );
  sendResponse(res, { message: messages.FETCHED, data: result.data, meta: result.meta });
});

const getPurchase = catchAsync(async (req, res) => {
  const purchase = await purchaseService.getPurchase(req.user._id, req.params.id);
  sendResponse(res, { message: messages.FETCHED, data: purchase });
});

module.exports = { createPurchase, getPurchasesByShop, getPurchase };
