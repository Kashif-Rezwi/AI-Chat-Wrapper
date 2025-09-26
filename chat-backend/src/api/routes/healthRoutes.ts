// Health routes
import { Router } from 'express';
import { healthController } from '../controllers/healthController.js';

const router = Router();

// GET /api/health - Health check endpoint
router.get('/', healthController);

export default router;
