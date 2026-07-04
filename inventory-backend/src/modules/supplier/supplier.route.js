const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { create, update } = require('./supplier.validation');
const controller = require('./supplier.controller');

router.use(protect);

router.post('/', validate(create), controller.createSupplier);
router.get('/shop/:shopId', controller.getSuppliersByShop);
router.get('/:id', controller.getSupplier);
router.patch('/:id', validate(update), controller.updateSupplier);
router.delete('/:id', controller.deleteSupplier);

module.exports = router;
