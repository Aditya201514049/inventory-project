const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const shopService = require('./shop.service');

const createShop = catchAsync(async (req, res) => {
  const shop = await shopService.createShop(req.user._id, req.body);
  sendResponse(res, { statusCode: 201, message: messages.CREATED, data: shop });
});

const getMyShops = catchAsync(async (req, res) => {
  const shops = await shopService.getMyShops(req.user._id, req.query);
  sendResponse(res, { message: messages.FETCHED, data: shops });
});

const getShop = catchAsync(async (req, res) => {
  const shop = await shopService.getShop(req.params.id, req.user._id);
  sendResponse(res, { message: messages.FETCHED, data: shop });
});

const updateShop = catchAsync(async (req, res) => {
  const shop = await shopService.updateShop(req.params.id, req.user._id, req.body);
  sendResponse(res, { message: messages.UPDATED, data: shop });
});

const deleteShop = catchAsync(async (req, res) => {
  const shop = await shopService.deleteShop(req.params.id, req.user._id);
  sendResponse(res, { message: 'Shop deactivated successfully', data: shop });
});

module.exports = { createShop, getMyShops, getShop, updateShop, deleteShop };
