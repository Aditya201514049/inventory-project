const create = (req) => {
  const { shop, items, paidAmount, discount, paymentMethod } = req.body || {};

  if (!shop) return { error: 'Shop is required' };

  if (!Array.isArray(items) || items.length === 0) {
    return { error: 'At least one sale item is required' };
  }

  for (const item of items) {
    if (!item.product) return { error: 'Each item must have a product' };
    if (!Number.isFinite(item.quantity) || item.quantity < 1) {
      return { error: 'Item quantity must be at least 1' };
    }
    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
      return { error: 'Item unit price cannot be negative' };
    }
  }

  if (paidAmount !== undefined && (!Number.isFinite(paidAmount) || paidAmount < 0)) {
    return { error: 'Paid amount cannot be negative' };
  }

  if (discount !== undefined && (!Number.isFinite(discount) || discount < 0)) {
    return { error: 'Discount cannot be negative' };
  }

  if (
    paymentMethod !== undefined &&
    !['CASH', 'CARD', 'BANK', 'MOBILE', 'OTHER'].includes(paymentMethod)
  ) {
    return { error: 'Invalid payment method' };
  }

  return { error: null };
};

module.exports = { create };
