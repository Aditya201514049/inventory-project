const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const categoryService = require('./category.service');

const createCategory = catchAsync(async (req, res) => {
  const category = await categoryService.createCategory(req.user._id, req.body);
  sendResponse(res, { statusCode: 201, message: messages.CREATED, data: category });
});

const getCategoriesByShop = catchAsync(async (req, res) => {
  const categories = await categoryService.getCategoriesByShop(
    req.user._id,
    req.params.shopId,
    req.query
  );
  sendResponse(res, { message: messages.FETCHED, data: categories });
});

const getCategory = catchAsync(async (req, res) => {
  const category = await categoryService.getCategory(req.user._id, req.params.id);
  sendResponse(res, { message: messages.FETCHED, data: category });
});

const updateCategory = catchAsync(async (req, res) => {
  const category = await categoryService.updateCategory(req.user._id, req.params.id, req.body);
  sendResponse(res, { message: messages.UPDATED, data: category });
});

const deleteCategory = catchAsync(async (req, res) => {
  const category = await categoryService.deleteCategory(req.user._id, req.params.id);
  sendResponse(res, { message: 'Category deactivated successfully', data: category });
});

module.exports = {
  createCategory,
  getCategoriesByShop,
  getCategory,
  updateCategory,
  deleteCategory,
};
