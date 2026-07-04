const create = (req) => {
  const { shop, category, name, purchasePrice, sellingPrice, stockQuantity, lowStockAlert } =
    req.body || {};

  if (!shop) return { error: 'Shop is required' };
  if (!category) return { error: 'Category is required' };
  if (!name || typeof name !== 'string' || name.trim().length < 1) {
    return { error: 'Product name is required' };
  }
  if (purchasePrice !== undefined && (typeof purchasePrice !== 'number' || purchasePrice < 0)) {
    return { error: 'Purchase price must be a non-negative number' };
  }
  if (sellingPrice !== undefined && (typeof sellingPrice !== 'number' || sellingPrice < 0)) {
    return { error: 'Selling price must be a non-negative number' };
  }
  if (stockQuantity !== undefined && (typeof stockQuantity !== 'number' || stockQuantity < 0)) {
    return { error: 'Stock quantity must be a non-negative number' };
  }
  if (lowStockAlert !== undefined && (typeof lowStockAlert !== 'number' || lowStockAlert < 0)) {
    return { error: 'Low stock alert must be a non-negative number' };
  }
  return { error: null };
};

const update = (req) => {
  const body = req.body || {};
  const allowed = [
    'category',
    'name',
    'sku',
    'purchasePrice',
    'sellingPrice',
    'lowStockAlert',
    'description',
    'status',
  ];
  const hasField = allowed.some((k) => body[k] !== undefined);
  if (!hasField) return { error: 'Provide at least one field to update' };

  if (body.status !== undefined && !['ACTIVE', 'INACTIVE'].includes(body.status)) {
    return { error: 'Status must be ACTIVE or INACTIVE' };
  }
  if (
    body.purchasePrice !== undefined &&
    (typeof body.purchasePrice !== 'number' || body.purchasePrice < 0)
  ) {
    return { error: 'Purchase price must be a non-negative number' };
  }
  if (
    body.sellingPrice !== undefined &&
    (typeof body.sellingPrice !== 'number' || body.sellingPrice < 0)
  ) {
    return { error: 'Selling price must be a non-negative number' };
  }
  if (body.stockQuantity !== undefined) {
    return { error: 'Use the stock adjustment endpoint to change stock quantity' };
  }
  return { error: null };
};

module.exports = { create, update };
