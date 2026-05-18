const logger = require('../utils/logger');
const { sendError } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  logger.error({
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

  if (err.code === 'ER_DUP_ENTRY') {
    return sendError(res, 'A record with this value already exists', 409);
  }

  if (err.name === 'UnauthorizedError') {
    return sendError(res, 'Invalid or expired token', 401);
  }

  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'Internal Server Error'
      : err.message;

  return sendError(res, message, statusCode);
};

const notFound = (req, res) => {
  return sendError(res, `Route ${req.method} ${req.path} not found`, 404);
};

module.exports = { errorHandler, notFound };