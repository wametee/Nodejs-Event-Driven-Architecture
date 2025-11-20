import { Request, Response, NextFunction } from 'express';
import AppError from '../utils/appError';

/**
 * Global Error Handler - Centralized error handling
 * 
 * This middleware handles all errors in the application:
 * - Operational errors (AppError instances)
 * - Programming errors (unexpected errors)
 * - Validation errors
 * - MongoDB errors
 * - JWT errors
 */

interface ErrorWithCode extends Error {
  statusCode?: number;
  status?: string;
  isOperational?: boolean;
  code?: number;
  path?: string;
  value?: any;
  keyValue?: Record<string, any>;
  errmsg?: string;
  errors?: Record<string, { message: string }>;
}

/**
 * Handle MongoDB CastError (invalid ID format)
 */
const handleCastErrorDB = (err: ErrorWithCode): AppError => {
  const message = `Invalid ${err.path}: ${err.value}.`;
  return new AppError(message, 400);
};

/**
 * Handle MongoDB duplicate field error
 */
const handleDuplicateFieldsDB = (err: ErrorWithCode): AppError => {
  let message = 'Duplicate field value. Please use another value!';
  
  // Modern Mongoose error structure
  if (err.keyValue) {
    const firstKey = Object.keys(err.keyValue)[0];
    const firstValue = err.keyValue[firstKey];
    message = `Duplicate field value: ${firstValue}. Please use another value!`;
  } 
  // Legacy error structure (fallback)
  else if (err.errmsg) {
    const value = err.errmsg.match(/(["'])(\\?.)*?\1/)?.[0];
    if (value) {
      message = `Duplicate field value: ${value}. Please use another value!`;
    }
  }

  return new AppError(message, 400);
};

/**
 * Handle MongoDB validation errors
 */
const handleValidationErrorDB = (err: ErrorWithCode): AppError => {
  const errors = Object.values(err.errors || {}).map((el: any) => el.message);
  const message = `Invalid input data. ${errors.join('. ')}`;
  return new AppError(message, 400);
};

/**
 * Handle JWT invalid token error
 */
const handleJWTError = (): AppError =>
  new AppError('Invalid token. Please log in again!', 401);

/**
 * Handle JWT expired token error
 */
const handleJWTExpiredError = (): AppError =>
  new AppError('Your token has expired! Please log in again.', 401);

/**
 * Send error response in development mode
 */
const sendErrorDev = (err: ErrorWithCode, req: Request, res: Response): void => {
  // Log error for debugging
  console.error('ERROR 💥', {
    status: err.status,
    statusCode: err.statusCode,
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString(),
  });

  // Send detailed error response
  res.status(err.statusCode || 500).json({
    status: err.status || 'error',
    error: err,
    message: err.message,
    stack: err.stack,
    ...(process.env.NODE_ENV === 'development' && {
      path: req.originalUrl,
      method: req.method,
    }),
  });
};

/**
 * Send error response in production mode
 */
const sendErrorProd = (err: AppError, req: Request, res: Response): void => {
  // Operational, trusted error: send message to client
  if (err.isOperational) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
    });
  } else {
    // Programming or other unknown error: don't leak error details
    // Log error for monitoring
    console.error('ERROR 💥', {
      message: err.message,
      stack: err.stack,
      url: req.originalUrl,
      method: req.method,
      timestamp: new Date().toISOString(),
    });

    // Send generic message
    res.status(500).json({
      status: 'error',
      message: 'Something went very wrong!',
    });
  }
};

/**
 * Global error handling middleware
 */
const globalErrorHandler = (
  err: ErrorWithCode,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  // Set default error properties
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    sendErrorDev(err, req, res);
  } else {
    // Production mode: handle specific error types
    let error: AppError | ErrorWithCode = { ...err };
    error.message = err.message;

    // Handle specific MongoDB errors
    if (error.name === 'CastError') {
      error = handleCastErrorDB(error);
    }
    if ((error as ErrorWithCode).code === 11000) {
      error = handleDuplicateFieldsDB(error);
    }
    if (error.name === 'ValidationError') {
      error = handleValidationErrorDB(error);
    }
    if (error.name === 'JsonWebTokenError') {
      error = handleJWTError();
    }
    if (error.name === 'TokenExpiredError') {
      error = handleJWTExpiredError();
    }

    sendErrorProd(error as AppError, req, res);
  }
};

export default globalErrorHandler;
