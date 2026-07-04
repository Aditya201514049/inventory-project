const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { create, update } = require('./shop.validation');
const controller = require('./shop.controller');

router.use(protect);

router.post('/', validate(create), controller.createShop);
router.get('/', controller.getMyShops);
router.get('/:id', controller.getShop);
router.patch('/:id', validate(update), controller.updateShop);
router.delete('/:id', controller.deleteShop);

module.exports = router;
