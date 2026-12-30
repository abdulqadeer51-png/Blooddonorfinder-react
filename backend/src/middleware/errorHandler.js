export function notFoundHandler(req, res) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  console.error('[API Error]', err);
  res.status(status).json({
    error: status >= 500 ? 'Internal server error.' : err.message,
  });
}
