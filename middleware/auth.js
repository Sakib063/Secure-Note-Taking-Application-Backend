const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    console.warn(`[AUTH] Missing or malformed token — ${req.method} ${req.originalUrl}`);
    return res.status(401).json({ message: 'Not authenticated' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) {
      console.warn(`[AUTH] Token valid but user not found — id: ${decoded.id}`);
      return res.status(401).json({ message: 'User not found' });
    }
    next();
  } catch (err) {
    console.warn(`[AUTH] Token verification failed — ${err.message}`);
    res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = { protect };
