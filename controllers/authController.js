const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

exports.register = async (req, res) => {
  try {
    const { name, email, password, interests } = req.body;
    const user = await User.create({ name, email, password, interests });
    const token = signToken(user._id);
    console.log(`[AUTH] New user registered — email: ${email}, id: ${user._id}`);
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(`[AUTH] Register failed — email: ${req.body?.email} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      console.warn('[AUTH] Login attempt with missing email or password');
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      console.warn(`[AUTH] Failed login attempt — email: ${email}`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user._id);
    console.log(`[AUTH] User logged in — email: ${email}, id: ${user._id}`);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(`[AUTH] Login error — email: ${req.body?.email} — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};
