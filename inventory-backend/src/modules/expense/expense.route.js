const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { create, update } = require('./expense.validation');
const controller = require('./expense.controller');

router.use(protect);

router.post('/', validate(create), controller.createExpense);
router.get('/shop/:shopId', controller.getExpensesByShop);
router.get('/:id', controller.getExpense);
router.patch('/:id', validate(update), controller.updateExpense);
router.delete('/:id', controller.deleteExpense);

module.exports = router;
