// Health controller - handles health check requests
import type { Request, Response } from 'express';
import type { ApiResponse } from '../../types/index.js';

/**
 * Health check endpoint
 * GET /api/health
 */
export const healthController = (req: Request, res: Response) => {
  const response: ApiResponse = {
    success: true,
    data: {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: Math.round(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
    },
    message: 'Server is running',
  };
  
  res.json(response);
};
