const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { create, update } = require('./product.validation');
const controller = require('./product.controller');

router.use(protect);

router.post('/', validate(create), controller.createProduct);
router.get('/shop/:shopId/low-stock', controller.getLowStockProducts);
router.get('/shop/:shopId', controller.getProductsByShop);
router.get('/:id', controller.getProduct);
router.patch('/:id', validate(update), controller.updateProduct);
router.delete('/:id', controller.deleteProduct);

module.exports = router;
