// Centralized query keys. All shop-scoped keys include shopId.
export const queryKeys = {
  me: ['auth', 'me'],
  shops: (params) => ['shops', params || {}],
  shop: (id) => ['shop', id],

  categories: (shopId, params) => ['categories', shopId, params || {}],
  category: (id) => ['category', id],

  products: (shopId, params) => ['products', shopId, params || {}],
  product: (id) => ['product', id],
  lowStock: (shopId) => ['products', shopId, 'low-stock'],

  suppliers: (shopId, params) => ['suppliers', shopId, params || {}],
  supplier: (id) => ['supplier', id],

  customers: (shopId, params) => ['customers', shopId, params || {}],
  customer: (id) => ['customer', id],

  purchases: (shopId, params) => ['purchases', shopId, params || {}],
  purchase: (id) => ['purchase', id],

  sales: (shopId, params) => ['sales', shopId, params || {}],
  sale: (id) => ['sale', id],

  expenses: (shopId, params) => ['expenses', shopId, params || {}],
  expense: (id) => ['expense', id],

  stockMovements: (shopId, params) => ['stock-movements', shopId, params || {}],
  stockMovementsByProduct: (productId, params) =>
    ['stock-movements', 'product', productId, params || {}],

  reportSummary: (shopId, params) => ['reports', shopId, 'summary', params || {}],
  reportStock: (shopId) => ['reports', shopId, 'stock'],
  reportLowStock: (shopId) => ['reports', shopId, 'low-stock'],
  reportDailySales: (shopId, params) => ['reports', shopId, 'daily-sales', params || {}],
  reportMonthlySales: (shopId, params) =>
    ['reports', shopId, 'monthly-sales', params || {}],
  reportTopProducts: (shopId, params) =>
    ['reports', shopId, 'top-products', params || {}],
};

// All shop-scoped query key prefixes for invalidation on shop switch
export const shopScopedKeyPrefixes = [
  'categories',
  'products',
  'suppliers',
  'customers',
  'purchases',
  'sales',
  'expenses',
  'stock-movements',
  'reports',
];