const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const updateProfile = (req) => {
  const { name, mobile } = req.body || {};

  if (!name && mobile === undefined) {
    return { error: 'Provide at least one field to update (name, mobile)' };
  }
  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length < 2) {
      return { error: 'Name must be at least 2 characters' };
    }
  }
  if (mobile !== undefined && mobile !== null && mobile !== '') {
    if (!/^[0-9+\-\s]{6,20}$/.test(mobile)) {
      return { error: 'Please provide a valid mobile number' };
    }
  }
  return { error: null };
};

module.exports = { isValidEmail, updateProfile };
