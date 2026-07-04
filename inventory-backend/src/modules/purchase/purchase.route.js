const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { create } = require('./purchase.validation');
const controller = require('./purchase.controller');

router.use(protect);

router.post('/', validate(create), controller.createPurchase);
router.get('/shop/:shopId', controller.getPurchasesByShop);
router.get('/:id', controller.getPurchase);

module.exports = router;
