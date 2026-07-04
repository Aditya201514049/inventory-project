const isValidEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const register = (req) => {
  const { name, email, password } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return { error: 'Name must be at least 2 characters' };
  }
  if (!email || !isValidEmail(email)) {
    return { error: 'Please provide a valid email' };
  }
  if (!password || password.length < 6) {
    return { error: 'Password must be at least 6 characters' };
  }
  if (req.body.mobile !== undefined && req.body.mobile !== null && req.body.mobile !== '') {
    if (!/^[0-9+\-\s]{6,20}$/.test(req.body.mobile)) {
      return { error: 'Please provide a valid mobile number' };
    }
  }
  return { error: null };
};

const login = (req) => {
  const { email, password } = req.body || {};
  if (!email || !isValidEmail(email)) {
    return { error: 'Please provide a valid email' };
  }
  if (!password) {
    return { error: 'Password is required' };
  }
  return { error: null };
};

module.exports = { register, login };
