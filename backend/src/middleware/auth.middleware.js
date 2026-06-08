const ApiError = require('../utils/apiError');
const { verifyToken } = require('../utils/jwt');

function authMiddleware(req, _res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Authorization token is required'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);

    req.user = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role || 'USER',
    };

    next();
  } catch (_error) {
    next(new ApiError(401, 'Invalid or expired token'));
  }
}

module.exports = authMiddleware;