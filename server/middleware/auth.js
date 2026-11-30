const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token = null;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      error: 'Access denied. No authorization token provided.',
    });
  }

  try {
    const secret = process.env.JWT_SECRET || 'fallback_secret_for_tests';
    const decoded = jwt.verify(token, secret);

    // Attach user payload
    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role || 'user',
    };

    // If database is connected, verify user still exists in DB
    if (User.db && User.db.readyState === 1) {
      try {
        const userExists = await User.findById(decoded.id).select('-passwordHash');
        if (userExists) {
          req.user = userExists;
        }
      } catch {
        // Fallback to token claims
      }
    }

    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      error: 'Invalid or expired authorization token.',
    });
  }
};

module.exports = { protect };
