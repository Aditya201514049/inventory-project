const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const productService = require('./product.service');

const createProduct = catchAsync(async (req, res) => {
  const product = await productService.createProduct(req.user._id, req.body);
  sendResponse(res, { statusCode: 201, message: messages.CREATED, data: product });
});

const getProductsByShop = catchAsync(async (req, res) => {
  const result = await productService.getProductsByShop(
    req.user._id,
    req.params.shopId,
    req.query
  );
  sendResponse(res, { message: messages.FETCHED, data: result.data, meta: result.meta });
});

const getProduct = catchAsync(async (req, res) => {
  const product = await productService.getProduct(req.user._id, req.params.id);
  sendResponse(res, { message: messages.FETCHED, data: product });
});

const updateProduct = catchAsync(async (req, res) => {
  const product = await productService.updateProduct(req.user._id, req.params.id, req.body);
  sendResponse(res, { message: messages.UPDATED, data: product });
});

const deleteProduct = catchAsync(async (req, res) => {
  const product = await productService.deleteProduct(req.user._id, req.params.id);
  sendResponse(res, { message: 'Product deactivated successfully', data: product });
});

const getLowStockProducts = catchAsync(async (req, res) => {
  const products = await productService.getLowStockProducts(req.user._id, req.params.shopId);
  sendResponse(res, { message: messages.FETCHED, data: products });
});

module.exports = {
  createProduct,
  getProductsByShop,
  getProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
};
