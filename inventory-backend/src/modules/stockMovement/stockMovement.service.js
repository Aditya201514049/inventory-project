const StockMovement = require('./stockMovement.model');
const Product = require('../product/product.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const {
  STOCK_MOVEMENT_TYPE,
  REFERENCE_TYPE,
} = require('../../constants/enums');
const checkShopOwnership = require('../../utils/checkShopOwnership');

const getByShop = async (userId, shopId, query = {}) => {
  await checkShopOwnership(shopId, userId);

  const filter = { shop: shopId };
  if (query.type) filter.type = query.type;
  if (query.product) filter.product = query.product;
  if (query.referenceType) filter.referenceType = query.referenceType;
  if (query.startDate || query.endDate) {
    filter.createdAt = {};
    if (query.startDate) filter.createdAt.$gte = new Date(query.startDate);
    if (query.endDate) filter.createdAt.$lte = new Date(query.endDate);
  }

  const limit = Math.min(Number(query.limit) || 100, 200);
  const page = Math.max(Number(query.page) || 1, 1);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    StockMovement.find(filter)
      .populate('product', 'name sku')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    StockMovement.countDocuments(filter),
  ]);

  return {
    data: items,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const getByProduct = async (userId, productId, query = {}) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError(messages.NOT_FOUND, 404);
  await checkShopOwnership(product.shop, userId);

  const filter = { product: productId };
  if (query.type) filter.type = query.type;

  const limit = Math.min(Number(query.limit) || 100, 200);
  const page = Math.max(Number(query.page) || 1, 1);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    StockMovement.find(filter)
      .populate('product', 'name sku')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    StockMovement.countDocuments(filter),
  ]);

  return {
    data: items,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const manualAdjust = async (userId, data) => {
  const { shop, product: productId, type, quantity, note } = data;

  await checkShopOwnership(shop, userId);

  const product = await Product.findById(productId);
  if (!product) throw new AppError('Product not found', 404);
  if (product.shop.toString() !== shop.toString()) {
    throw new AppError('Product must belong to the same shop', 400);
  }

  const previousStock = product.stockQuantity;
  let newStock;

  if (type === STOCK_MOVEMENT_TYPE.ADJUSTMENT_IN) {
    newStock = previousStock + quantity;
  } else {
    if (previousStock < quantity) {
      throw new AppError(messages.STOCK_INSUFFICIENT, 400);
    }
    newStock = previousStock - quantity;
  }

  await Product.updateOne(
    { _id: product._id },
    { $set: { stockQuantity: newStock } }
  );

  const movement = await StockMovement.create({
    shop,
    product: product._id,
    type,
    quantity,
    previousStock,
    currentStock: newStock,
    referenceType: REFERENCE_TYPE.MANUAL_ADJUSTMENT,
    referenceId: product._id,
    note: note || `Manual ${type === STOCK_MOVEMENT_TYPE.ADJUSTMENT_IN ? 'increase' : 'decrease'}`,
  });

  await movement.populate('product', 'name sku');
  return movement;
};

module.exports = { getByShop, getByProduct, manualAdjust };
