const Supplier = require('./supplier.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const { STATUS } = require('../../constants/enums');
const checkShopOwnership = require('../../utils/checkShopOwnership');

const createSupplier = async (userId, data) => {
  await checkShopOwnership(data.shop, userId);
  return Supplier.create(data);
};

const getSuppliersByShop = async (userId, shopId, { status, search } = {}) => {
  await checkShopOwnership(shopId, userId);
  const filter = { shop: shopId };
  if (status) filter.status = status;
  if (search) filter.name = { $regex: search, $options: 'i' };
  return Supplier.find(filter).sort({ createdAt: -1 });
};

const getSupplier = async (userId, supplierId) => {
  const supplier = await Supplier.findById(supplierId);
  if (!supplier) throw new AppError(messages.NOT_FOUND, 404);
  await checkShopOwnership(supplier.shop, userId);
  return supplier;
};

const updateSupplier = async (userId, supplierId, data) => {
  const supplier = await getSupplier(userId, supplierId);
  Object.assign(supplier, data);
  await supplier.save();
  return supplier;
};

const deleteSupplier = async (userId, supplierId) => {
  const supplier = await getSupplier(userId, supplierId);
  supplier.status = STATUS.INACTIVE;
  await supplier.save();
  return supplier;
};

module.exports = {
  createSupplier,
  getSuppliersByShop,
  getSupplier,
  updateSupplier,
  deleteSupplier,
};
