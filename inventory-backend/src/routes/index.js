const express = require('express');
const router = express.Router();

router.use('/auth', require('../modules/auth/auth.route'));
router.use('/users', require('../modules/user/user.route'));
router.use('/shops', require('../modules/shop/shop.route'));
router.use('/categories', require('../modules/category/category.route'));
router.use('/products', require('../modules/product/product.route'));
router.use('/suppliers', require('../modules/supplier/supplier.route'));
router.use('/customers', require('../modules/customer/customer.route'));
router.use('/purchases', require('../modules/purchase/purchase.route'));
router.use('/sales', require('../modules/sale/sale.route'));
router.use('/expenses', require('../modules/expense/expense.route'));
router.use('/stock-movements', require('../modules/stockMovement/stockMovement.route'));
router.use('/reports', require('../modules/report/report.route'));

module.exports = router;
