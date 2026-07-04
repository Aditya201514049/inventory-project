// Centralized endpoint paths
import { axiosInstance } from './axiosInstance.js';

// ---- Auth ----
export const authApi = {
  register: (payload) => axiosInstance.post('/auth/register', payload),
  login: (payload) => axiosInstance.post('/auth/login', payload),
  me: () => axiosInstance.get('/auth/me'),
};

// ---- Shops ----
export const shopApi = {
  list: (params) => axiosInstance.get('/shops', { params }),
  get: (id) => axiosInstance.get(`/shops/${id}`),
  create: (payload) => axiosInstance.post('/shops', payload),
  update: (id, payload) => axiosInstance.patch(`/shops/${id}`, payload),
  deactivate: (id) => axiosInstance.delete(`/shops/${id}`),
};

// ---- Categories ----
export const categoryApi = {
  listByShop: (shopId, params) =>
    axiosInstance.get(`/categories/shop/${shopId}`, { params }),
  get: (id) => axiosInstance.get(`/categories/${id}`),
  create: (payload) => axiosInstance.post('/categories', payload),
  update: (id, payload) => axiosInstance.patch(`/categories/${id}`, payload),
  deactivate: (id) => axiosInstance.delete(`/categories/${id}`),
};

// ---- Products ----
export const productApi = {
  listByShop: (shopId, params) =>
    axiosInstance.get(`/products/shop/${shopId}`, { params }),
  lowStock: (shopId) => axiosInstance.get(`/products/shop/${shopId}/low-stock`),
  get: (id) => axiosInstance.get(`/products/${id}`),
  create: (payload) => axiosInstance.post('/products', payload),
  update: (id, payload) => axiosInstance.patch(`/products/${id}`, payload),
  deactivate: (id) => axiosInstance.delete(`/products/${id}`),
};

// ---- Suppliers ----
export const supplierApi = {
  listByShop: (shopId, params) =>
    axiosInstance.get(`/suppliers/shop/${shopId}`, { params }),
  get: (id) => axiosInstance.get(`/suppliers/${id}`),
  create: (payload) => axiosInstance.post('/suppliers', payload),
  update: (id, payload) => axiosInstance.patch(`/suppliers/${id}`, payload),
  deactivate: (id) => axiosInstance.delete(`/suppliers/${id}`),
};

// ---- Customers ----
export const customerApi = {
  listByShop: (shopId, params) =>
    axiosInstance.get(`/customers/shop/${shopId}`, { params }),
  get: (id) => axiosInstance.get(`/customers/${id}`),
  create: (payload) => axiosInstance.post('/customers', payload),
  update: (id, payload) => axiosInstance.patch(`/customers/${id}`, payload),
  deactivate: (id) => axiosInstance.delete(`/customers/${id}`),
};

// ---- Purchases ----
export const purchaseApi = {
  listByShop: (shopId, params) =>
    axiosInstance.get(`/purchases/shop/${shopId}`, { params }),
  get: (id) => axiosInstance.get(`/purchases/${id}`),
  create: (payload) => axiosInstance.post('/purchases', payload),
};

// ---- Sales ----
export const saleApi = {
  listByShop: (shopId, params) =>
    axiosInstance.get(`/sales/shop/${shopId}`, { params }),
  get: (id) => axiosInstance.get(`/sales/${id}`),
  create: (payload) => axiosInstance.post('/sales', payload),
};

// ---- Expenses ----
export const expenseApi = {
  listByShop: (shopId, params) =>
    axiosInstance.get(`/expenses/shop/${shopId}`, { params }),
  get: (id) => axiosInstance.get(`/expenses/${id}`),
  create: (payload) => axiosInstance.post('/expenses', payload),
  update: (id, payload) => axiosInstance.patch(`/expenses/${id}`, payload),
  delete: (id) => axiosInstance.delete(`/expenses/${id}`),
};

// ---- Stock Movements ----
export const stockMovementApi = {
  listByShop: (shopId, params) =>
    axiosInstance.get(`/stock-movements/shop/${shopId}`, { params }),
  listByProduct: (productId, params) =>
    axiosInstance.get(`/stock-movements/product/${productId}`, { params }),
  adjust: (payload) => axiosInstance.post('/stock-movements/adjust', payload),
};

// ---- Reports ----
export const reportApi = {
  summary: (shopId, params) =>
    axiosInstance.get(`/reports/${shopId}/summary`, { params }),
  stock: (shopId) => axiosInstance.get(`/reports/${shopId}/stock`),
  lowStock: (shopId) => axiosInstance.get(`/reports/${shopId}/low-stock`),
  dailySales: (shopId, params) =>
    axiosInstance.get(`/reports/${shopId}/daily-sales`, { params }),
  monthlySales: (shopId, params) =>
    axiosInstance.get(`/reports/${shopId}/monthly-sales`, { params }),
  topProducts: (shopId, params) =>
    axiosInstance.get(`/reports/${shopId}/top-products`, { params }),
};

// ---- User profile ----
export const userApi = {
  profile: () => axiosInstance.get('/users/profile'),
  updateProfile: (payload) => axiosInstance.patch('/users/profile', payload),
};