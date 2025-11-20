/**
 * AppError - Custom error class for operational errors
 * 
 * This class extends the native Error class to create custom,
 * operational errors that can be handled by the global error handler.
 * 
 * Operational errors are errors we can predict and handle gracefully,
 * such as validation errors, authentication failures, etc.
 */
class AppError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;

