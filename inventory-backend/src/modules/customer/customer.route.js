const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { create, update } = require('./customer.validation');
const controller = require('./customer.controller');

router.use(protect);

router.post('/', validate(create), controller.createCustomer);
router.get('/shop/:shopId', controller.getCustomersByShop);
router.get('/:id', controller.getCustomer);
router.patch('/:id', validate(update), controller.updateCustomer);
router.delete('/:id', controller.deleteCustomer);

module.exports = router;
