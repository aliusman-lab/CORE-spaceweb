export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function errorHandler(err, _req, res, _next) {
  const status = err.status || 500;
  const code = err.code || 'INTERNAL_ERROR';
  const message =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Something went wrong on our side. Please try again.'
      : err.message || 'Unexpected error.';

  if (status >= 500) {
    console.error(`[error] ${code}:`, err.message);
  }

  res.status(status).json({
    error: { code, message },
  });
}
