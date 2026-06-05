const router = require('express').Router();
console.log('Loaded auth routes:', __filename);
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const sign = (user) =>
  jwt.sign(
    { id: user._id, username: user.username, email: user.email },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '7d' }
  );

// POST /api/auth/signup
router.post('/signup', async (req, res, next) => {
  try {
    console.log('Signup handler start');
    const { username, email, password } = req.body;
    console.log('Signup payload:', { username, email: email && email.slice(0,5) + '...' });
    if (!username || !email || !password)
      return res.status(400).json({ message: 'All fields required' });

    if (username.trim().length < 3)
      return res.status(400).json({ message: 'Username must be at least 3 characters' });

    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' });

    const exists = await User.findOne({ $or: [{ email: email.toLowerCase() }, { username }] });
    if (exists) return res.status(400).json({ message: 'Email or username already taken' });

    const user = new User({ username: username.trim(), email: email.toLowerCase(), password });
    console.log('Before saving user');
    await user.save();
    console.log('After saving user');

    const token = sign(user);
    res.status(201).json({ token, user: { id: user._id, username: user.username, email: user.email } });
  } catch (err) {
    console.error('Signup error stack:', err && err.stack ? err.stack : err);
    if (err.code === 11000)
      return res.status(400).json({ message: 'Email or username already taken' });
    if (typeof next === 'function') return next(err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

// Simple ping route for diagnostics
router.get('/ping', (req, res) => {
  console.log('Auth ping received');
  res.json({ ok: true });
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });

    const match = await user.comparePassword(password);
    if (!match) return res.status(400).json({ message: 'Invalid credentials' });

    const token = sign(user);
    res.json({ token, user: { id: user._id, username: user.username, email: user.email } });
  } catch (err) {
    console.error('Login error:', err);
    if (typeof next === 'function') return next(err);
    return res.status(500).json({ message: err.message || 'Server error' });
  }
});

router.use((err, req, res, next) => {
  res.status(500).json({ message: err.message });
});

module.exports = router;