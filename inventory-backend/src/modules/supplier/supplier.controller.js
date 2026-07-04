const catchAsync = require('../../utils/catchAsync');
const sendResponse = require('../../utils/sendResponse');
const messages = require('../../constants/messages');
const supplierService = require('./supplier.service');

const createSupplier = catchAsync(async (req, res) => {
  const supplier = await supplierService.createSupplier(req.user._id, req.body);
  sendResponse(res, { statusCode: 201, message: messages.CREATED, data: supplier });
});

const getSuppliersByShop = catchAsync(async (req, res) => {
  const suppliers = await supplierService.getSuppliersByShop(
    req.user._id,
    req.params.shopId,
    req.query
  );
  sendResponse(res, { message: messages.FETCHED, data: suppliers });
});

const getSupplier = catchAsync(async (req, res) => {
  const supplier = await supplierService.getSupplier(req.user._id, req.params.id);
  sendResponse(res, { message: messages.FETCHED, data: supplier });
});

const updateSupplier = catchAsync(async (req, res) => {
  const supplier = await supplierService.updateSupplier(req.user._id, req.params.id, req.body);
  sendResponse(res, { message: messages.UPDATED, data: supplier });
});

const deleteSupplier = catchAsync(async (req, res) => {
  const supplier = await supplierService.deleteSupplier(req.user._id, req.params.id);
  sendResponse(res, { message: 'Supplier deactivated successfully', data: supplier });
});

module.exports = {
  createSupplier,
  getSuppliersByShop,
  getSupplier,
  updateSupplier,
  deleteSupplier,
};
