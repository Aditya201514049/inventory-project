const create = (req) => {
  const { shop, name } = req.body || {};
  if (!shop) return { error: 'Shop is required' };
  if (!name || typeof name !== 'string' || name.trim().length < 1) {
    return { error: 'Customer name is required' };
  }
  if (req.body.email !== undefined && req.body.email !== null && req.body.email !== '') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email)) {
      return { error: 'Please provide a valid email' };
    }
  }
  return { error: null };
};

const update = (req) => {
  const { name, status, email } = req.body || {};
  if (name === undefined && status === undefined && email === undefined && req.body.phone === undefined && req.body.address === undefined) {
    return { error: 'Provide at least one field to update' };
  }
  if (email !== undefined && email !== null && email !== '') {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { error: 'Please provide a valid email' };
    }
  }
  if (status !== undefined && !['ACTIVE', 'INACTIVE'].includes(status)) {
    return { error: 'Status must be ACTIVE or INACTIVE' };
  }
  return { error: null };
};

module.exports = { create, update };
