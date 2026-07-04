const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { create } = require('./sale.validation');
const controller = require('./sale.controller');

router.use(protect);

router.post('/', validate(create), controller.createSale);
router.get('/shop/:shopId', controller.getSalesByShop);
router.get('/:id', controller.getSale);

module.exports = router;
