const AppError = require('../utils/AppError');

/**
 * Generic validation middleware factory.
 *
 * A validator is a function `(req) => { error: string | null }`.
 *
 * Usage:
 *   router.post('/', validate(createProductValidator), controller.createProduct)
 */
const validate = (validator) => (req, res, next) => {
  try {
    const result = validator(req);
    if (result && result.error) {
      return next(new AppError(result.error, 400));
    }
    next();
  } catch (err) {
    next(err);
  }
};

module.exports = validate;
