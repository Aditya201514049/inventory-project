const Purchase = require('../modules/purchase/purchase.model');

/**
 * Generates the next purchase number like PUR-000001.
 * Scoped per shop.
 */
const generatePurchaseNo = async (shopId) => {
  const count = await Purchase.countDocuments({ shop: shopId });
  const next = count + 1;
  return `PUR-${String(next).padStart(6, '0')}`;
};

module.exports = generatePurchaseNo;
