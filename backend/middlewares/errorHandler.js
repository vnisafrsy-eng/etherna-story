export const errorHandler = (err, req, res, next) => {
  console.error('API Error:', err);

  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Terjadi kesalahan pada internal server',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
