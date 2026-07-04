const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { adjust } = require('./stockMovement.validation');
const controller = require('./stockMovement.controller');

router.use(protect);

router.post('/adjust', validate(adjust), controller.manualAdjust);
router.get('/shop/:shopId', controller.getByShop);
router.get('/product/:productId', controller.getByProduct);

module.exports = router;
