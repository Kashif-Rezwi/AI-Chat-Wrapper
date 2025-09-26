// Error handling middleware for Express
import type { Request, Response, NextFunction } from 'express';
import type { ApiResponse } from '../types/index.js';


/**
 * Async error wrapper
 * Automatically catches errors from async route handlers
 */
export function asyncHandler<T extends Request, U extends Response>(
  fn: (req: T, res: U, next: NextFunction) => Promise<any>
) {
  return (req: T, res: U, next: NextFunction): void => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
