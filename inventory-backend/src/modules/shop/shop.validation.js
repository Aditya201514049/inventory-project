const create = (req) => {
  const { name, currency } = req.body || {};
  if (!name || typeof name !== 'string' || name.trim().length < 1) {
    return { error: 'Shop name is required' };
  }
  if (currency !== undefined && typeof currency !== 'string') {
    return { error: 'Currency must be a string' };
  }
  return { error: null };
};

const update = (req) => {
  const { name, currency, status, phone, address } = req.body || {};
  if (
    name === undefined &&
    currency === undefined &&
    status === undefined &&
    phone === undefined &&
    address === undefined
  ) {
    return { error: 'Provide at least one field to update' };
  }
  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 1)) {
    return { error: 'Shop name cannot be empty' };
  }
  if (status !== undefined && !['ACTIVE', 'INACTIVE'].includes(status)) {
    return { error: 'Status must be ACTIVE or INACTIVE' };
  }
  return { error: null };
};

module.exports = { create, update };
