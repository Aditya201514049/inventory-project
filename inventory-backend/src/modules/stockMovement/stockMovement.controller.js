const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const stockMovementService = require('./stockMovement.service');

const getByShop = catchAsync(async (req, res) => {
  const result = await stockMovementService.getByShop(
    req.user._id,
    req.params.shopId,
    req.query
  );
  sendResponse(res, { message: messages.FETCHED, data: result.data, meta: result.meta });
});

const getByProduct = catchAsync(async (req, res) => {
  const result = await stockMovementService.getByProduct(
    req.user._id,
    req.params.productId,
    req.query
  );
  sendResponse(res, { message: messages.FETCHED, data: result.data, meta: result.meta });
});

const manualAdjust = catchAsync(async (req, res) => {
  const movement = await stockMovementService.manualAdjust(req.user._id, req.body);
  sendResponse(res, {
    statusCode: 201,
    message: 'Stock adjusted successfully',
    data: movement,
  });
});

module.exports = { getByShop, getByProduct, manualAdjust };
