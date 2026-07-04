const Expense = require('./expense.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const checkShopOwnership = require('../../utils/checkShopOwnership');

const createExpense = async (userId, data) => {
  await checkShopOwnership(data.shop, userId);
  return Expense.create(data);
};

const getExpensesByShop = async (userId, shopId, query = {}) => {
  await checkShopOwnership(shopId, userId);

  const filter = { shop: shopId };
  if (query.category) filter.category = query.category;
  if (query.startDate || query.endDate) {
    filter.expenseDate = {};
    if (query.startDate) filter.expenseDate.$gte = new Date(query.startDate);
    if (query.endDate) filter.expenseDate.$lte = new Date(query.endDate);
  }

  const limit = Math.min(Number(query.limit) || 100, 200);
  const page = Math.max(Number(query.page) || 1, 1);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Expense.find(filter).sort({ expenseDate: -1, createdAt: -1 }).skip(skip).limit(limit),
    Expense.countDocuments(filter),
  ]);

  return {
    data: items,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const getExpense = async (userId, expenseId) => {
  const expense = await Expense.findById(expenseId);
  if (!expense) throw new AppError(messages.NOT_FOUND, 404);
  await checkShopOwnership(expense.shop, userId);
  return expense;
};

const updateExpense = async (userId, expenseId, data) => {
  const expense = await getExpense(userId, expenseId);
  Object.assign(expense, data);
  await expense.save();
  return expense;
};

const deleteExpense = async (userId, expenseId) => {
  const expense = await getExpense(userId, expenseId);
  await expense.deleteOne();
  return expense;
};

module.exports = {
  createExpense,
  getExpensesByShop,
  getExpense,
  updateExpense,
  deleteExpense,
};
