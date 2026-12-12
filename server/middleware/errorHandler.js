// 404 for unknown routes
const notFound = (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Centralized error handler: converts every error into a clean JSON response.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Server error';

  if (err.name === 'CastError') { statusCode = 400; message = 'Invalid id format'; }
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors).map((e) => e.message).join(', ');
  }
  if (err.code === 11000) { statusCode = 409; message = 'Email is already registered'; }

  if (statusCode === 500 && process.env.NODE_ENV !== 'test') console.error(err);

  res.status(statusCode).json({
    success: false,
    // never leak internal details for unexpected errors in production
    message: statusCode === 500 && process.env.NODE_ENV === 'production' ? 'Server error' : message,
  });
};

module.exports = { notFound, errorHandler };
