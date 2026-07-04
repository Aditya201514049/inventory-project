const { EXPENSE_CATEGORY, PAYMENT_METHOD } = require('../../constants/enums');

const create = (req) => {
  const { shop, title, amount, category, paymentMethod } = req.body || {};

  if (!shop) return { error: 'Shop is required' };
  if (!title || typeof title !== 'string' || title.trim().length < 1) {
    return { error: 'Expense title is required' };
  }
  if (amount === undefined || typeof amount !== 'number' || amount < 0) {
    return { error: 'Amount must be a non-negative number' };
  }
  if (category !== undefined && !Object.values(EXPENSE_CATEGORY).includes(category)) {
    return { error: 'Invalid expense category' };
  }
  if (
    paymentMethod !== undefined &&
    !Object.values(PAYMENT_METHOD).includes(paymentMethod)
  ) {
    return { error: 'Invalid payment method' };
  }
  return { error: null };
};

const update = (req) => {
  const { title, amount, category, paymentMethod } = req.body || {};

  if (
    title === undefined &&
    amount === undefined &&
    category === undefined &&
    paymentMethod === undefined &&
    req.body.expenseDate === undefined &&
    req.body.note === undefined
  ) {
    return { error: 'Provide at least one field to update' };
  }
  if (amount !== undefined && (typeof amount !== 'number' || amount < 0)) {
    return { error: 'Amount must be a non-negative number' };
  }
  if (category !== undefined && !Object.values(EXPENSE_CATEGORY).includes(category)) {
    return { error: 'Invalid expense category' };
  }
  if (paymentMethod !== undefined && !Object.values(PAYMENT_METHOD).includes(paymentMethod)) {
    return { error: 'Invalid payment method' };
  }
  return { error: null };
};

module.exports = { create, update };
