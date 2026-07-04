const express = require('express');
const router = express.Router();
const validate = require('../../middlewares/validate.middleware');
const { protect } = require('../../middlewares/auth.middleware');
const { register, login } = require('./auth.validation');
const controller = require('./auth.controller');

router.post('/register', validate(register), controller.register);
router.post('/login', validate(login), controller.login);
router.get('/me', protect, controller.getMe);

module.exports = router;
