import { Request, Response, NextFunction } from 'express';

/**
 * catchAsync - Wrapper function for async route handlers
 * 
 * This utility eliminates the need for try-catch blocks in every route handler.
 * It catches any errors and passes them to the global error handler.
 * 
 * @param fn - Async function that handles the route
 * @returns Express middleware function
 * 
 * Usage:
 * export const getPets = catchAsync(async (req, res, next) => {
 *   const pets = await petService.getPetsByOwner(req.userId!);
 *   res.json({ pets });
 * });
 */
const catchAsync = (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
};

export default catchAsync;




