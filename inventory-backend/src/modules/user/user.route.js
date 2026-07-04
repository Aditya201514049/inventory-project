const express = require('express');
const router = express.Router();
const { protect } = require('../../middlewares/auth.middleware');
const validate = require('../../middlewares/validate.middleware');
const { updateProfile } = require('./user.validation');
const controller = require('./user.controller');

router.use(protect);

router.get('/profile', controller.getProfile);
router.patch('/profile', validate(updateProfile), controller.updateProfile);

module.exports = router;
