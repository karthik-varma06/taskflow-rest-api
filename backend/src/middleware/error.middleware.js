function errorMiddleware(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.details || null;

  if (err.code === '23505') {
    message = 'A record with the same unique value already exists';
  }

  if (err.code === '23503') {
    message = 'Related record not found';
  }

  if (err.code === '22P02') {
    message = 'Invalid id or data format';
  }

  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}

module.exports = errorMiddleware;
