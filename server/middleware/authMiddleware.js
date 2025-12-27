const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  console.log('Auth middleware executed');
  // Accept token from Authorization header or query string (for media streaming) or body.token
  const tokenFromHeader = req.headers.authorization && req.headers.authorization.split(' ')[1];
  const token = tokenFromHeader || req.query?.token || req.body?.token;
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('Decoded user:', decoded);
    
    // Try to find user by the ID in token (could be old ObjectId or new regNumber)
    let user = await User.findById(decoded.id).select('-password');
    
    // Fallback: if decoded.id looks like ObjectId and not found, try to find by regNumber
    // This is a temporary workaround during migration
    if (!user && typeof decoded.id === 'string' && decoded.id.length === 24) {
      console.log('User not found with ObjectId, searching by role and trying alternatives...');
      // For now, just reject to force re-login
      return res.status(401).json({ message: 'User session expired. Please log in again.' });
    }
    
    if (!user) {
      console.log('User not found with ID from token:', decoded.id);
      return res.status(401).json({ message: 'User not found. Please log in again.' });
    }
    
    // Set both _id and regNumber on req.user for compatibility
    req.user = user;
    req.user._id = user._id || decoded.id;
    
    next();
  } catch (err) {
    console.error('Auth error:', err.message);
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

module.exports = protect;
