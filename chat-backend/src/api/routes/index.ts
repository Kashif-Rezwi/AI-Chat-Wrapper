// Main routes file - combines all route modules
import { Router } from 'express';
import chatRoutes from './chatRoutes.js';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import { rateLimiter } from '../../middleware/rateLimiter.js';

const router = Router();

// Apply general rate limiting to all routes
// router.use(rateLimiter); // Commented out for testing

// Health routes (no additional rate limiting needed)
router.use('/health', healthRoutes);

// Authentication routes (no additional rate limiting needed)
router.use('/auth', authRoutes);

// Chat routes (has additional AI-specific rate limiting)
router.use('/chat', chatRoutes);

export default router;
