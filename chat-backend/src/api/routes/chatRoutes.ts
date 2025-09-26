// Chat routes
import { Router } from 'express';
import { 
  chatController, 
  getChats, 
  getChat, 
  createNewChat, 
  updateChat, 
  deleteChatController,
  updateSystemPrompt,
  getSystemPrompt
} from '../controllers/chatController.js';
import { aiRateLimiter } from '../../middleware/rateLimiter.js';
import { optionalAuth, authenticateToken } from '../../middleware/auth.js';

const router = Router();

// POST /api/chat - Generate AI chat response (authentication required)
router.post('/', authenticateToken, /* aiRateLimiter, */ chatController); // Rate limiter commented out for testing

// GET /api/chat - Get user's chat history (auth required)
router.get('/', authenticateToken, getChats);

// GET /api/chat/:id - Get specific chat (auth required)
router.get('/:id', authenticateToken, getChat);

// POST /api/chat/new - Create new chat (auth required)
router.post('/new', authenticateToken, createNewChat);

// PUT /api/chat/:id - Update chat title (auth required)
router.put('/:id', authenticateToken, updateChat);

// DELETE /api/chat/:id - Delete chat (auth required)
router.delete('/:id', authenticateToken, deleteChatController);

// System prompt management
// GET /api/chat/:id/system-prompt - Get system prompt (auth required)
router.get('/:id/system-prompt', authenticateToken, getSystemPrompt);

// PUT /api/chat/:id/system-prompt - Update system prompt (auth required)
router.put('/:id/system-prompt', authenticateToken, updateSystemPrompt);

export default router;
