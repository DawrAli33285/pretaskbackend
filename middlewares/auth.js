const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../utils/config');
const AppError = require('../utils/AppError');

module.exports = function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'Authentication required'));
  }

  try {
    req.user = jwt.verify(token, jwtSecret);
    next();
  } catch (err) {
    next(new AppError(401, 'Invalid or expired token'));
  }
};