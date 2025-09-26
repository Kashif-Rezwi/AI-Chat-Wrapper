// Chat controller - handles chat-related HTTP requests
import type { Request, Response } from 'express';
import { generateChatResponse } from '../services/aiService.js';
import { saveChatConversation, createChat, addMessageToChat, getUserChats, getChatById, updateChatTitle, deleteChat, updateChatSystemPrompt, getChatSystemPrompt } from '../services/chatService.js';
import { validate, chatRequestSchema, systemPromptSchema } from '../../utils/validation.js';
import { asyncHandler } from '../../middleware/errorHandler.js';
import type { ChatRequest, AuthenticatedRequest, ApiResponse } from '../../types/index.js';

/**
 * Handle streaming chat requests
 * POST /api/chat
 */
export const chatController = asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  // Validate the request data
  const chatRequest: ChatRequest = validate(chatRequestSchema, req.body);

  // Set headers for streaming response
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Transfer-Encoding', 'chunked');

  try {
    // Generate streaming AI response
    const result = await generateChatResponse(chatRequest);

    // Stream the response
    for await (const delta of result.textStream) {
      res.write(delta);
    }

    // Send final usage information as JSON after the stream
    const usage = await result.usage;
    res.write(`\n\n[USAGE]${JSON.stringify({
      promptTokens: usage?.inputTokens || 0,
      completionTokens: usage?.outputTokens || 0,
      totalTokens: usage?.totalTokens || 0,
    })}`);

    // Save the conversation (user is guaranteed to be authenticated)
    try {
      // Add the AI response to the messages
      const allMessages = [...chatRequest.messages];
      const aiResponse = await result.text;
      allMessages.push({
        role: 'assistant',
        content: aiResponse,
        timestamp: new Date()
      });

      // Save the conversation with system prompt if provided
      await saveChatConversation(req.user!.id, allMessages, undefined, chatRequest.systemPrompt);
    } catch (saveError) {
      console.error('Failed to save chat:', saveError);
      // Don't fail the request if saving fails
    }

    res.end();
  } catch (error) {
    console.error('Streaming error:', error);
    res.write(`\n\n[ERROR]${JSON.stringify({ error: 'Streaming failed' })}`);
    res.end();
  }
});

/**
 * Get user's chat history
 * GET /api/chat
 */
export const getChats = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse>) => {
  const limit = parseInt(req.query.limit as string) || 50;
  const offset = parseInt(req.query.offset as string) || 0;

  try {
    const chats = await getUserChats(req.user!.id, limit, offset);
    
    res.json({
      success: true,
      data: chats,
      message: 'Chats retrieved successfully'
    });
  } catch (error) {
    console.error('Get chats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve chats',
      message: 'An error occurred while retrieving your chats'
    });
  }
});

/**
 * Get a specific chat
 * GET /api/chat/:id
 */
export const getChat = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse>) => {
  const { id } = req.params;

  try {
    const chat = await getChatById(id, req.user!.id);
    
    if (!chat) {
      res.status(404).json({
        success: false,
        error: 'Chat not found',
        message: 'The requested chat was not found'
      });
      return;
    }

    res.json({
      success: true,
      data: chat,
      message: 'Chat retrieved successfully'
    });
  } catch (error) {
    console.error('Get chat error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve chat',
      message: 'An error occurred while retrieving the chat'
    });
  }
});

/**
 * Create a new chat
 * POST /api/chat/new
 */
export const createNewChat = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse>) => {
  const { title, systemPrompt } = req.body;

  try {
    const chat = await createChat(req.user!.id, title || 'New Chat', systemPrompt);
    
    res.status(201).json({
      success: true,
      data: chat,
      message: 'Chat created successfully'
    });
  } catch (error) {
    console.error('Create chat error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create chat',
      message: 'An error occurred while creating the chat'
    });
  }
});

/**
 * Update chat title
 * PUT /api/chat/:id
 */
export const updateChat = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse>) => {
  const { id } = req.params;
  const { title } = req.body;

  if (!title) {
    res.status(400).json({
      success: false,
      error: 'Title required',
      message: 'Please provide a title for the chat'
    });
    return;
  }

  try {
    const chat = await updateChatTitle(id, req.user!.id, title);
    
    if (!chat) {
      res.status(404).json({
        success: false,
        error: 'Chat not found',
        message: 'The requested chat was not found'
      });
      return;
    }

    res.json({
      success: true,
      data: chat,
      message: 'Chat updated successfully'
    });
  } catch (error) {
    console.error('Update chat error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update chat',
      message: 'An error occurred while updating the chat'
    });
  }
});

/**
 * Delete a chat
 * DELETE /api/chat/:id
 */
export const deleteChatController = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse>) => {
  const { id } = req.params;

  try {
    const deleted = await deleteChat(id, req.user!.id);
    
    if (!deleted) {
      res.status(404).json({
        success: false,
        error: 'Chat not found',
        message: 'The requested chat was not found'
      });
      return;
    }

    res.json({
      success: true,
      message: 'Chat deleted successfully'
    });
  } catch (error) {
    console.error('Delete chat error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete chat',
      message: 'An error occurred while deleting the chat'
    });
  }
});

/**
 * Update system prompt for a chat
 * PUT /api/chat/:id/system-prompt
 */
export const updateSystemPrompt = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse>) => {
  const { id } = req.params;
  const { systemPrompt } = validate(systemPromptSchema, req.body);

  try {
    const chat = await updateChatSystemPrompt(id, req.user!.id, systemPrompt);
    
    if (!chat) {
      res.status(404).json({
        success: false,
        error: 'Chat not found',
        message: 'The requested chat was not found'
      });
      return;
    }

    res.json({
      success: true,
      data: {
        systemPrompt: chat.systemPrompt,
        updatedAt: chat.updatedAt
      },
      message: 'System prompt updated successfully'
    });
  } catch (error) {
    console.error('Update system prompt error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update system prompt',
      message: 'An error occurred while updating the system prompt'
    });
  }
});

/**
 * Get system prompt for a chat
 * GET /api/chat/:id/system-prompt
 */
export const getSystemPrompt = asyncHandler(async (req: AuthenticatedRequest, res: Response<ApiResponse>) => {
  const { id } = req.params;

  try {
    const systemPrompt = await getChatSystemPrompt(id, req.user!.id);
    
    if (systemPrompt === null) {
      res.status(404).json({
        success: false,
        error: 'Chat not found',
        message: 'The requested chat was not found'
      });
      return;
    }

    res.json({
      success: true,
      data: {
        systemPrompt: systemPrompt || '',
        chatId: id
      },
      message: 'System prompt retrieved successfully'
    });
  } catch (error) {
    console.error('Get system prompt error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get system prompt',
      message: 'An error occurred while retrieving the system prompt'
    });
  }
});
