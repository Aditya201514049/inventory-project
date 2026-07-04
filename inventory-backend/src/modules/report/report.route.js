const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const controller = require('./report.controller');

router.use(protect);

router.get('/:shopId/summary', controller.summary);
router.get('/:shopId/stock', controller.stockReport);
router.get('/:shopId/low-stock', controller.lowStock);
router.get('/:shopId/daily-sales', controller.dailySales);
router.get('/:shopId/monthly-sales', controller.monthlySales);
router.get('/:shopId/top-products', controller.topProducts);

module.exports = router;
