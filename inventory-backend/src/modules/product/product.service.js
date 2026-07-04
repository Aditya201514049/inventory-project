const Product = require('./product.model');
const Category = require('../category/category.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const { STATUS } = require('../../constants/enums');
const checkShopOwnership = require('../../utils/checkShopOwnership');

const createProduct = async (userId, data) => {
  await checkShopOwnership(data.shop, userId);

  const category = await Category.findById(data.category);
  if (!category) throw new AppError('Category not found', 404);
  if (category.shop.toString() !== data.shop.toString()) {
    throw new AppError('Category must belong to the same shop as the product', 400);
  }

  return Product.create(data);
};

const getProductsByShop = async (userId, shopId, query = {}) => {
  await checkShopOwnership(shopId, userId);

  const filter = { shop: shopId };
  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;

  if (query.search) {
    const rx = new RegExp(query.search, 'i');
    filter.$or = [{ name: rx }, { sku: rx }];
  }

  const limit = Math.min(Number(query.limit) || 100, 200);
  const page = Math.max(Number(query.page) || 1, 1);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Product.find(filter)
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    data: items,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const getProduct = async (userId, productId) => {
  const product = await Product.findById(productId).populate('category', 'name');
  if (!product) throw new AppError(messages.NOT_FOUND, 404);
  await checkShopOwnership(product.shop, userId);
  return product;
};

const updateProduct = async (userId, productId, data) => {
  const product = await getProduct(userId, productId);

  if (data.category) {
    const category = await Category.findById(data.category);
    if (!category) throw new AppError('Category not found', 404);
    if (category.shop.toString() !== product.shop.toString()) {
      throw new AppError('Category must belong to the same shop as the product', 400);
    }
  }

  Object.assign(product, data);
  await product.save();
  return product;
};

const deleteProduct = async (userId, productId) => {
  const product = await getProduct(userId, productId);
  product.status = STATUS.INACTIVE;
  await product.save();
  return product;
};

const getLowStockProducts = async (userId, shopId) => {
  await checkShopOwnership(shopId, userId);
  return Product.find({
    shop: shopId,
    status: STATUS.ACTIVE,
    $expr: { $lte: ['$stockQuantity', '$lowStockAlert'] },
  }).sort({ stockQuantity: 1 });
};

module.exports = {
  createProduct,
  getProductsByShop,
  getProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
};
