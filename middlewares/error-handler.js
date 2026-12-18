function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (req.originalUrl.startsWith('/api')) {
    return res.status(status).json({
      error: message,
      details: err.details || undefined
    });
  }

  res.status(status).render('error', {
    title: 'Error',
    status,
    message,
    details: err.details || null
  });
}

module.exports = errorHandler;