// Authentication routes
import { Router } from 'express';
import { register, login, logout, getProfile, getUser } from '../controllers/authController.js';
import { authenticateToken } from '../../middleware/auth.js';

const router = Router();

// Public routes (no authentication required)
router.post('/register', register);
router.post('/login', login);

// Protected routes (authentication required)
router.post('/logout', authenticateToken, logout);
router.get('/profile', authenticateToken, getProfile);
router.get('/user/:id', authenticateToken, getUser);

export default router;
