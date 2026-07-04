const Category = require('./category.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const { STATUS } = require('../../constants/enums');
const checkShopOwnership = require('../../utils/checkShopOwnership');

const createCategory = async (userId, data) => {
  await checkShopOwnership(data.shop, userId);
  return Category.create(data);
};

const getCategoriesByShop = async (userId, shopId, { status, search } = {}) => {
  await checkShopOwnership(shopId, userId);
  const filter = { shop: shopId };
  if (status) filter.status = status;
  if (search) filter.name = { $regex: search, $options: 'i' };
  return Category.find(filter).sort({ name: 1 });
};

const getCategory = async (userId, categoryId) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new AppError(messages.NOT_FOUND, 404);
  await checkShopOwnership(category.shop, userId);
  return category;
};

const updateCategory = async (userId, categoryId, data) => {
  const category = await getCategory(userId, categoryId);
  Object.assign(category, data);
  await category.save();
  return category;
};

const deleteCategory = async (userId, categoryId) => {
  const category = await getCategory(userId, categoryId);
  category.status = STATUS.INACTIVE;
  await category.save();
  return category;
};

module.exports = {
  createCategory,
  getCategoriesByShop,
  getCategory,
  updateCategory,
  deleteCategory,
};
