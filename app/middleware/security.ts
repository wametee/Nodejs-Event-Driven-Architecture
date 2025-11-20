import { Request, Response, NextFunction } from 'express';
import validator from 'validator';

/**
 * XSS Sanitization Middleware
 * Sanitizes user input to prevent XSS attacks
 */
export const sanitizeInput = (req: Request, res: Response, next: NextFunction): void => {
  // Sanitize query parameters
  if (req.query) {
    Object.keys(req.query).forEach((key) => {
      if (typeof req.query[key] === 'string') {
        req.query[key] = validator.escape(req.query[key] as string);
      }
    });
  }

  // Sanitize body parameters
  if (req.body && typeof req.body === 'object') {
    sanitizeObject(req.body);
  }

  next();
};

/**
 * Recursively sanitize object properties
 */
const sanitizeObject = (obj: any): void => {
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      if (typeof obj[key] === 'string') {
        obj[key] = validator.escape(obj[key]);
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitizeObject(obj[key]);
      }
    }
  }
};

/**
 * HTTP Parameter Pollution Prevention Middleware
 * Prevents duplicate parameters in query string
 */
export const preventParameterPollution = (whitelist: string[] = []) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    // Handle query parameters
    if (req.query) {
      const queryKeys = Object.keys(req.query);
      const seen = new Set<string>();

      for (const key of queryKeys) {
        // Allow whitelisted parameters to have multiple values
        if (whitelist.includes(key)) {
          continue;
        }

        // For non-whitelisted parameters, take only the first value
        if (seen.has(key)) {
          const value = req.query[key];
          if (Array.isArray(value)) {
            req.query[key] = value[0];
          }
        } else {
          seen.add(key);
        }
      }
    }

    next();
  };
};

