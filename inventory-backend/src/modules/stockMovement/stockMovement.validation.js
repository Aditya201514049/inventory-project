const { STOCK_MOVEMENT_TYPE, REFERENCE_TYPE } = require('../../constants/enums');

const adjust = (req) => {
  const { shop, product, type, quantity, note } = req.body || {};

  if (!shop) return { error: 'Shop is required' };
  if (!product) return { error: 'Product is required' };

  if (
    type !== STOCK_MOVEMENT_TYPE.ADJUSTMENT_IN &&
    type !== STOCK_MOVEMENT_TYPE.ADJUSTMENT_OUT
  ) {
    return { error: 'Type must be ADJUSTMENT_IN or ADJUSTMENT_OUT' };
  }

  if (!Number.isFinite(quantity) || quantity < 1) {
    return { error: 'Quantity must be at least 1' };
  }

  if (note !== undefined && typeof note !== 'string') {
    return { error: 'Note must be a string' };
  }

  return { error: null };
};

module.exports = { adjust };
