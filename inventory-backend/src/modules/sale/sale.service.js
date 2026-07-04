const Sale = require('./sale.model');
const Product = require('../product/product.model');
const Customer = require('../customer/customer.model');
const StockMovement = require('../stockMovement/stockMovement.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const { PAYMENT_STATUS, STOCK_MOVEMENT_TYPE, REFERENCE_TYPE } = require('../../constants/enums');
const checkShopOwnership = require('../../utils/checkShopOwnership');
const generateInvoiceNo = require('../../utils/generateInvoiceNo');

const determinePaymentStatus = (paidAmount, totalAmount) => {
  if (paidAmount <= 0) return PAYMENT_STATUS.DUE;
  if (paidAmount >= totalAmount) return PAYMENT_STATUS.PAID;
  return PAYMENT_STATUS.PARTIAL;
};

const getSalesByShop = async (userId, shopId, query = {}) => {
  await checkShopOwnership(shopId, userId);

  const filter = { shop: shopId };
  if (query.customer) filter.customer = query.customer;
  if (query.startDate || query.endDate) {
    filter.saleDate = {};
    if (query.startDate) filter.saleDate.$gte = new Date(query.startDate);
    if (query.endDate) filter.saleDate.$lte = new Date(query.endDate);
  }

  const limit = Math.min(Number(query.limit) || 100, 200);
  const page = Math.max(Number(query.page) || 1, 1);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Sale.find(filter)
      .populate('customer', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Sale.countDocuments(filter),
  ]);

  return {
    data: items,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const getSale = async (userId, saleId) => {
  const sale = await Sale.findById(saleId)
    .populate('customer', 'name phone email address')
    .populate('items.product', 'name sku');
  if (!sale) throw new AppError(messages.NOT_FOUND, 404);
  await checkShopOwnership(sale.shop, userId);
  return sale;
};

const createSale = async (userId, data) => {
  const {
    shop,
    customer,
    items,
    paidAmount = 0,
    discount = 0,
    paymentMethod,
    note,
    saleDate,
  } = data;

  await checkShopOwnership(shop, userId);

  if (customer) {
    const customerDoc = await Customer.findById(customer);
    if (!customerDoc) throw new AppError('Customer not found', 404);
    if (customerDoc.shop.toString() !== shop.toString()) {
      throw new AppError('Customer must belong to the same shop', 400);
    }
  }

  const productIds = items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds }, shop });
  if (products.length !== productIds.length) {
    throw new AppError('One or more products do not belong to this shop', 400);
  }

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  // Stock availability check
  const aggregated = new Map();
  for (const i of items) {
    const key = i.product.toString();
    aggregated.set(key, (aggregated.get(key) || 0) + i.quantity);
  }
  for (const [key, qty] of aggregated) {
    const product = productMap.get(key);
    if (!product || product.stockQuantity < qty) {
      throw new AppError(
        messages.STOCK_INSUFFICIENT,
        400
      );
    }
  }

  const computedItems = items.map((i) => {
    const subtotal = Number((i.quantity * i.unitPrice).toFixed(2));
    return {
      product: i.product,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      subtotal,
    };
  });

  const subtotal = Number(computedItems.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
  const safeDiscount = Math.max(0, Number(discount) || 0);
  const totalAmount = Number(Math.max(0, subtotal - safeDiscount).toFixed(2));
  const paid = Math.max(0, Number(paidAmount) || 0);
  const dueAmount = Number(Math.max(0, totalAmount - paid).toFixed(2));
  const paymentStatus = determinePaymentStatus(paid, totalAmount);
  const invoiceNo = await generateInvoiceNo(shop);

  const sale = await Sale.create({
    shop,
    customer: customer || null,
    invoiceNo,
    saleDate: saleDate || new Date(),
    items: computedItems,
    subtotal,
    discount: safeDiscount,
    totalAmount,
    paidAmount: paid,
    dueAmount,
    paymentStatus,
    paymentMethod: paymentMethod || 'CASH',
    note,
  });

  const movementDocs = [];
  for (const i of computedItems) {
    const product = productMap.get(i.product.toString());
    const previousStock = product.stockQuantity;
    const newStock = previousStock - i.quantity;

    if (newStock < 0) {
      throw new AppError(messages.STOCK_NEGATIVE, 400);
    }

    await Product.updateOne(
      { _id: product._id },
      { $set: { stockQuantity: newStock } }
    );

    movementDocs.push({
      shop,
      product: product._id,
      type: STOCK_MOVEMENT_TYPE.SALE_OUT,
      quantity: i.quantity,
      previousStock,
      currentStock: newStock,
      referenceType: REFERENCE_TYPE.SALE,
      referenceId: sale._id,
      note: `Sale ${invoiceNo}`,
    });
  }

  await StockMovement.insertMany(movementDocs);

  return getSale(userId, sale._id);
};

module.exports = { createSale, getSalesByShop, getSale };
