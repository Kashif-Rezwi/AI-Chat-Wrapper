// Rate limiting middleware
import rateLimit from 'express-rate-limit';

/**
 * Rate limiting middleware
 * Prevents users from making too many requests too quickly
 */
export const rateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Maximum 100 requests per window
  message: {
    success: false,
    error: 'Too many requests',
    message: 'Please wait before making more requests',
  },
  standardHeaders: true,
});

/**
 * Stricter rate limiter for AI endpoints
 * Since AI requests are more expensive
 */
export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // Maximum 20 AI requests per window
  message: {
    success: false,
    error: 'Too many AI requests',
    message: 'Please wait before making more AI requests',
  },
  standardHeaders: true,
});
