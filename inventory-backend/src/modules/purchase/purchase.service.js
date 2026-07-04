const Purchase = require('./purchase.model');
const Product = require('../product/product.model');
const Supplier = require('../supplier/supplier.model');
const StockMovement = require('../stockMovement/stockMovement.model');
const AppError = require('../../utils/AppError');
const messages = require('../../constants/messages');
const { PAYMENT_STATUS, STOCK_MOVEMENT_TYPE, REFERENCE_TYPE } = require('../../constants/enums');
const checkShopOwnership = require('../../utils/checkShopOwnership');
const generatePurchaseNo = require('../../utils/generatePurchaseNo');

const determinePaymentStatus = (paidAmount, totalAmount) => {
  if (paidAmount <= 0) return PAYMENT_STATUS.DUE;
  if (paidAmount >= totalAmount) return PAYMENT_STATUS.PAID;
  return PAYMENT_STATUS.PARTIAL;
};

const getPurchasesByShop = async (userId, shopId, query = {}) => {
  await checkShopOwnership(shopId, userId);

  const filter = { shop: shopId };
  if (query.supplier) filter.supplier = query.supplier;
  if (query.startDate || query.endDate) {
    filter.purchaseDate = {};
    if (query.startDate) filter.purchaseDate.$gte = new Date(query.startDate);
    if (query.endDate) filter.purchaseDate.$lte = new Date(query.endDate);
  }

  const limit = Math.min(Number(query.limit) || 100, 200);
  const page = Math.max(Number(query.page) || 1, 1);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Purchase.find(filter)
      .populate('supplier', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Purchase.countDocuments(filter),
  ]);

  return {
    data: items,
    meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
  };
};

const getPurchase = async (userId, purchaseId) => {
  const purchase = await Purchase.findById(purchaseId)
    .populate('supplier', 'name phone email address')
    .populate('items.product', 'name sku');
  if (!purchase) throw new AppError(messages.NOT_FOUND, 404);
  await checkShopOwnership(purchase.shop, userId);
  return purchase;
};

const createPurchase = async (userId, data) => {
  const { shop, supplier, items, paidAmount = 0, paymentMethod, note, purchaseDate } = data;

  await checkShopOwnership(shop, userId);

  const supplierDoc = await Supplier.findById(supplier);
  if (!supplierDoc) throw new AppError('Supplier not found', 404);
  if (supplierDoc.shop.toString() !== shop.toString()) {
    throw new AppError('Supplier must belong to the same shop', 400);
  }

  const productIds = items.map((i) => i.product);
  const products = await Product.find({ _id: { $in: productIds }, shop });
  if (products.length !== productIds.length) {
    throw new AppError('One or more products do not belong to this shop', 400);
  }

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));

  const computedItems = items.map((i) => {
    const subtotal = Number((i.quantity * i.unitPrice).toFixed(2));
    return {
      product: i.product,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      subtotal,
    };
  });

  const totalAmount = Number(
    computedItems.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2)
  );
  const paid = Math.max(0, Number(paidAmount) || 0);
  const dueAmount = Number(Math.max(0, totalAmount - paid).toFixed(2));
  const paymentStatus = determinePaymentStatus(paid, totalAmount);
  const purchaseNo = await generatePurchaseNo(shop);

  const purchase = await Purchase.create({
    shop,
    supplier,
    purchaseNo,
    purchaseDate: purchaseDate || new Date(),
    items: computedItems,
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
    const newStock = previousStock + i.quantity;

    await Product.updateOne(
      { _id: product._id },
      { $set: { stockQuantity: newStock } }
    );

    movementDocs.push({
      shop,
      product: product._id,
      type: STOCK_MOVEMENT_TYPE.PURCHASE_IN,
      quantity: i.quantity,
      previousStock,
      currentStock: newStock,
      referenceType: REFERENCE_TYPE.PURCHASE,
      referenceId: purchase._id,
      note: `Purchase ${purchaseNo}`,
    });
  }

  await StockMovement.insertMany(movementDocs);

  return getPurchase(userId, purchase._id);
};

module.exports = { createPurchase, getPurchasesByShop, getPurchase };
