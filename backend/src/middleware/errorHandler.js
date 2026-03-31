const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  if (err.code === '23505') {
    statusCode = 409;
    const match = err.detail?.match(/Key \((.+)\)=\((.+)\)/);
    message = match ? `${match[1]} already exists` : 'Duplicate entry';
  }

  if (err.code === '23503') {
    statusCode = 400;
    message = 'Referenced record not found';
  }

  if (err.code === '23514') {
    statusCode = 400;
    message = 'Constraint violation: ' + (err.detail || 'Invalid data');
  }

  if (err.name === 'ValidationError') statusCode = 422;
  if (err.name === 'CastError') { statusCode = 400; message = 'Invalid ID format'; }

  const response = { success: false, message };

  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    response.code = err.code;
  }

  console.error(`[${new Date().toISOString()}] ${statusCode} ${req.method} ${req.path}:`, message);
  res.status(statusCode).json(response);
};

class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.name = 'AppError';
  }
}

const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
};

module.exports = { errorHandler, AppError, notFound };
