const Shop = require('../modules/shop/shop.model');
const AppError = require('./AppError');
const messages = require('../constants/messages');

/**
 * Verifies that the given shopId belongs to the logged-in user.
 * Returns the shop document. Throws 403/404 on failure.
 */
const checkShopOwnership = async (shopId, userId) => {
  if (!shopId) throw new AppError('Shop id is required', 400);

  const shop = await Shop.findById(shopId);
  if (!shop) throw new AppError(messages.NOT_FOUND, 404);
  if (shop.owner.toString() !== userId.toString()) {
    throw new AppError(messages.FORBIDDEN, 403);
  }
  return shop;
};

module.exports = checkShopOwnership;
