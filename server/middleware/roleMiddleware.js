// middleware that returns a middleware checking that req.user.role is in the allowed roles
const roleAccess = (roles) => (req, res, next) => {
  console.log('roleAccess check - roles allowed:', roles, 'user.role:', req.user ? req.user.role : 'no user');
  if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
  // allow if user's role is one of the allowed roles
  if (!roles || roles.length === 0) return next();
  if (roles.includes(req.user.role)) {
    console.log('roleAccess ALLOWED');
    return next();
  }
  console.log('roleAccess DENIED');
  return res.status(403).json({ message: 'Forbidden' });
};

module.exports = roleAccess;
