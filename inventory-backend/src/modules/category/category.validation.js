const create = (req) => {
  const { shop, name } = req.body || {};
  if (!shop) return { error: 'Shop is required' };
  if (!name || typeof name !== 'string' || name.trim().length < 1) {
    return { error: 'Category name is required' };
  }
  return { error: null };
};

const update = (req) => {
  const { name, description, status } = req.body || {};
  if (name === undefined && description === undefined && status === undefined) {
    return { error: 'Provide at least one field to update' };
  }
  if (name !== undefined && (typeof name !== 'string' || name.trim().length < 1)) {
    return { error: 'Category name cannot be empty' };
  }
  if (status !== undefined && !['ACTIVE', 'INACTIVE'].includes(status)) {
    return { error: 'Status must be ACTIVE or INACTIVE' };
  }
  return { error: null };
};

module.exports = { create, update };
