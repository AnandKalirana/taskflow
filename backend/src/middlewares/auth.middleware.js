const { verifyToken } = require('../utils/jwt');
const { sendError } = require('../utils/response');
const UserModel = require('../models/user.model');
const logger = require('../utils/logger');

const authenticate = async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    return sendError(res, 'Authentication token required', 401);
  }

  try {
    const decoded = verifyToken(token);
    const user = await UserModel.findById(decoded.id);

    if (!user) {
      return sendError(res, 'User associated with this token no longer exists', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return sendError(res, 'Token expired', 401);
    }
    logger.error(`Token verification failed: ${err.message}`);
    return sendError(res, 'Invalid token', 401);
  }
};

module.exports = { authenticate };