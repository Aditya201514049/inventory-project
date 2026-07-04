module.exports = {
  // Auth
  REGISTER_SUCCESS: 'User registered successfully',
  LOGIN_SUCCESS: 'Login successful',
  PROFILE_FETCHED: 'Profile fetched successfully',
  PROFILE_UPDATED: 'Profile updated successfully',

  // Generic
  CREATED: 'Created successfully',
  UPDATED: 'Updated successfully',
  DELETED: 'Deleted successfully',
  FETCHED: 'Fetched successfully',

  // Errors
  UNAUTHORIZED: 'You are not authorized to access this resource',
  INVALID_CREDENTIALS: 'Invalid email or password',
  NOT_FOUND: 'Resource not found',
  FORBIDDEN: 'You do not have access to this resource',
  VALIDATION_ERROR: 'Validation failed',
  SERVER_ERROR: 'Internal server error',
  DUPLICATE_KEY: 'Duplicate value error',

  // Business
  STOCK_INSUFFICIENT: 'Insufficient stock for one or more products',
  STOCK_NEGATIVE: 'Stock cannot become negative',
  SHOP_OWNERSHIP_REQUIRED: 'You do not own this shop',
};
