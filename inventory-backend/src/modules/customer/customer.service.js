const Customer = require('./customer.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const { STATUS } = require('../../constants/enums');
const checkShopOwnership = require('../../utils/checkShopOwnership');

const createCustomer = async (userId, data) => {
  await checkShopOwnership(data.shop, userId);
  return Customer.create(data);
};

const getCustomersByShop = async (userId, shopId, { status, search } = {}) => {
  await checkShopOwnership(shopId, userId);
  const filter = { shop: shopId };
  if (status) filter.status = status;
  if (search) {
    const rx = new RegExp(search, 'i');
    filter.$or = [{ name: rx }, { phone: rx }];
  }
  return Customer.find(filter).sort({ createdAt: -1 });
};

const getCustomer = async (userId, customerId) => {
  const customer = await Customer.findById(customerId);
  if (!customer) throw new AppError(messages.NOT_FOUND, 404);
  await checkShopOwnership(customer.shop, userId);
  return customer;
};

const updateCustomer = async (userId, customerId, data) => {
  const customer = await getCustomer(userId, customerId);
  Object.assign(customer, data);
  await customer.save();
  return customer;
};

const deleteCustomer = async (userId, customerId) => {
  const customer = await getCustomer(userId, customerId);
  customer.status = STATUS.INACTIVE;
  await customer.save();
  return customer;
};

module.exports = {
  createCustomer,
  getCustomersByShop,
  getCustomer,
  updateCustomer,
  deleteCustomer,
};
