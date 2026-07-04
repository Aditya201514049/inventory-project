const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { create, update } = require('./category.validation');
const controller = require('./category.controller');

router.use(protect);

router.post('/', validate(create), controller.createCategory);
router.get('/shop/:shopId', controller.getCategoriesByShop);
router.get('/:id', controller.getCategory);
router.patch('/:id', validate(update), controller.updateCategory);
router.delete('/:id', controller.deleteCategory);

module.exports = router;
