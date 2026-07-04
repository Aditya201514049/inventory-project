const Shop = require('./shop.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const { STATUS } = require('../../constants/enums');

const createShop = async (userId, data) => {
  return Shop.create({ owner: userId, ...data });
};

const getMyShops = async (userId, { status } = {}) => {
  const filter = { owner: userId };
  if (status) filter.status = status;
  return Shop.find(filter).sort({ createdAt: -1 });
};

const getShop = async (shopId, userId) => {
  const shop = await Shop.findById(shopId);
  if (!shop) throw new AppError(messages.NOT_FOUND, 404);
  if (shop.owner.toString() !== userId.toString()) {
    throw new AppError(messages.FORBIDDEN, 403);
  }
  return shop;
};

const updateShop = async (shopId, userId, data) => {
  const shop = await getShop(shopId, userId);
  Object.assign(shop, data);
  await shop.save();
  return shop;
};

const deleteShop = async (shopId, userId) => {
  const shop = await getShop(shopId, userId);
  shop.status = STATUS.INACTIVE;
  await shop.save();
  return shop;
};

module.exports = { createShop, getMyShops, getShop, updateShop, deleteShop };
