const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

exports.createAdmin = async (req, res) => {
  try {
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      return res.status(403).json({ message: 'An admin already exists. This endpoint is disabled.' });
    }

    const { name, email, password, interests } = req.body;
    const user = await User.create({ name, email, password, interests, role: 'admin' });
    const token = signToken(user._id);
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, interests: user.interests } });
  } catch (err) {
    console.error(`[AUTH] createFirstAdmin failed — email: ${req.body?.email} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.register = async (req, res) => {
  try {
    const { name, email, password, interests } = req.body;
    const user = await User.create({ name, email, password, interests });
    const token = signToken(user._id);
    res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, interests: user.interests } });
  } catch (err) {
    console.error(`[AUTH] Register failed — email: ${req.body?.email} — ${err.message}`);
    res.status(400).json({ message: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken(user._id);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, interests: user.interests } });
  } catch (err) {
    console.error(`[AUTH] Login error — email: ${req.body?.email} — ${err.stack || err.message}`);
    res.status(500).json({ message: err.message });
  }
};
