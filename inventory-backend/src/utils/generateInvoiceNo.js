const Sale = require('../modules/sale/sale.model');

/**
 * Generates the next invoice number like INV-000001.
 * Scoped per shop.
 */
const generateInvoiceNo = async (shopId) => {
  const count = await Sale.countDocuments({ shop: shopId });
  const next = count + 1;
  return `INV-${String(next).padStart(6, '0')}`;
};

module.exports = generateInvoiceNo;
