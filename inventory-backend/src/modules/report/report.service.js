const mongoose = require('mongoose');
const Sale = require('../sale/sale.model');
const Purchase = require('../purchase/purchase.model');
const Expense = require('../expense/expense.model');
const Product = require('../product/product.model');
const { STATUS } = require('../../constants/enums');
const checkShopOwnership = require('../../utils/checkShopOwnership');

const buildDateFilter = (query, field = 'createdAt') => {
  const f = {};
  if (query.startDate) f.$gte = new Date(query.startDate);
  if (query.endDate) f.$lte = new Date(query.endDate);
  return Object.keys(f).length ? { [field]: f } : {};
};

const getSummary = async (userId, shopId, query = {}) => {
  await checkShopOwnership(shopId, userId);

  const saleDateFilter = buildDateFilter(query, 'saleDate');
  const purchaseDateFilter = buildDateFilter(query, 'purchaseDate');
  const expenseDateFilter = buildDateFilter(query, 'expenseDate');

  const [salesAgg, purchasesAgg, expensesAgg, stockAgg] = await Promise.all([
    Sale.aggregate([
      { $match: { shop: new mongoose.Types.ObjectId(shopId), ...saleDateFilter } },
      { $group: { _id: null, totalSales: { $sum: '$totalAmount' }, salesCount: { $sum: 1 } } },
    ]),
    Purchase.aggregate([
      { $match: { shop: new mongoose.Types.ObjectId(shopId), ...purchaseDateFilter } },
      { $group: { _id: null, totalPurchases: { $sum: '$totalAmount' }, purchasesCount: { $sum: 1 } } },
    ]),
    Expense.aggregate([
      { $match: { shop: new mongoose.Types.ObjectId(shopId), ...expenseDateFilter } },
      { $group: { _id: null, totalExpenses: { $sum: '$amount' }, expensesCount: { $sum: 1 } } },
    ]),
    Product.aggregate([
      { $match: { shop: new mongoose.Types.ObjectId(shopId), status: STATUS.ACTIVE } },
      {
        $group: {
          _id: null,
          stockValuePurchase: { $sum: { $multiply: ['$stockQuantity', '$purchasePrice'] } },
          stockValueSelling: { $sum: { $multiply: ['$stockQuantity', '$sellingPrice'] } },
          totalProducts: { $sum: 1 },
          totalUnits: { $sum: '$stockQuantity' },
        },
      },
    ]),
  ]);

  const totalSales = salesAgg[0]?.totalSales || 0;
  const totalPurchases = purchasesAgg[0]?.totalPurchases || 0;
  const totalExpenses = expensesAgg[0]?.totalExpenses || 0;
  const profit = Number((totalSales - totalPurchases - totalExpenses).toFixed(2));

  return {
    totalSales: Number(totalSales.toFixed(2)),
    salesCount: salesAgg[0]?.salesCount || 0,
    totalPurchases: Number(totalPurchases.toFixed(2)),
    purchasesCount: purchasesAgg[0]?.purchasesCount || 0,
    totalExpenses: Number(totalExpenses.toFixed(2)),
    expensesCount: expensesAgg[0]?.expensesCount || 0,
    estimatedProfit: profit,
    currentStockValue: {
      purchaseValue: Number((stockAgg[0]?.stockValuePurchase || 0).toFixed(2)),
      sellingValue: Number((stockAgg[0]?.stockValueSelling || 0).toFixed(2)),
    },
    totalProducts: stockAgg[0]?.totalProducts || 0,
    totalUnitsInStock: stockAgg[0]?.totalUnits || 0,
  };
};

const getCurrentStockReport = async (userId, shopId) => {
  await checkShopOwnership(shopId, userId);
  return Product.find({ shop: shopId, status: STATUS.ACTIVE })
    .populate('category', 'name')
    .select('name sku stockQuantity purchasePrice sellingPrice lowStockAlert')
    .sort({ name: 1 });
};

const getLowStockReport = async (userId, shopId) => {
  await checkShopOwnership(shopId, userId);
  return Product.find({
    shop: shopId,
    status: STATUS.ACTIVE,
    $expr: { $lte: ['$stockQuantity', '$lowStockAlert'] },
  })
    .populate('category', 'name')
    .select('name sku stockQuantity lowStockAlert')
    .sort({ stockQuantity: 1 });
};

const getDailySales = async (userId, shopId, query = {}) => {
  await checkShopOwnership(shopId, userId);
  const match = { shop: new mongoose.Types.ObjectId(shopId), ...buildDateFilter(query, 'saleDate') };

  return Sale.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$saleDate' } },
        totalSales: { $sum: '$totalAmount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
};

const getMonthlySales = async (userId, shopId, query = {}) => {
  await checkShopOwnership(shopId, userId);
  const match = { shop: new mongoose.Types.ObjectId(shopId), ...buildDateFilter(query, 'saleDate') };

  return Sale.aggregate([
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$saleDate' } },
        totalSales: { $sum: '$totalAmount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);
};

const getTopSellingProducts = async (userId, shopId, query = {}) => {
  await checkShopOwnership(shopId, userId);
  const match = { shop: new mongoose.Types.ObjectId(shopId), ...buildDateFilter(query, 'saleDate') };
  const limit = Math.min(Number(query.limit) || 10, 50);

  return Sale.aggregate([
    { $match: match },
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.product',
        totalQuantity: { $sum: '$items.quantity' },
        totalRevenue: { $sum: '$items.subtotal' },
      },
    },
    { $sort: { totalQuantity: -1 } },
    { $limit: limit },
    {
      $lookup: {
        from: 'products',
        localField: '_id',
        foreignField: '_id',
        as: 'product',
      },
    },
    { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 1,
        name: '$product.name',
        sku: '$product.sku',
        totalQuantity: 1,
        totalRevenue: 1,
      },
    },
  ]);
};

module.exports = {
  getSummary,
  getCurrentStockReport,
  getLowStockReport,
  getDailySales,
  getMonthlySales,
  getTopSellingProducts,
};
