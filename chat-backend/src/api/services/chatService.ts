// Chat service - handles chat-related database operations
import { Chat, IChat, IChatMessage } from '../../models/Chat.js';
import config from '../../config/index.js';
import type { ChatMessage, User } from '../../types/index.js';

/**
 * Create a new chat for a user
 */
export async function createChat(userId: string, title: string = 'New Chat', systemPrompt?: string): Promise<IChat> {
  try {
    const chat = new Chat({
      userId,
      title,
      systemPrompt: systemPrompt || config.defaultSystemPrompt,
      messages: []
    });

    await chat.save();
    return chat;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to create chat: ${error.message}`);
    }
    throw new Error('Failed to create chat');
  }
}

/**
 * Get all chats for a user
 */
export async function getUserChats(userId: string, limit: number = 50, offset: number = 0): Promise<IChat[]> {
  try {
    const chats = await Chat.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(limit)
      .skip(offset)
      .exec();

    return chats;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to get user chats: ${error.message}`);
    }
    throw new Error('Failed to get user chats');
  }
}

/**
 * Get a specific chat by ID
 */
export async function getChatById(chatId: string, userId: string): Promise<IChat | null> {
  try {
    const chat = await Chat.findOne({ _id: chatId, userId }).exec();
    return chat;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to get chat: ${error.message}`);
    }
    throw new Error('Failed to get chat');
  }
}

/**
 * Add a message to a chat
 */
export async function addMessageToChat(
  chatId: string, 
  userId: string, 
  message: ChatMessage
): Promise<IChat | null> {
  try {
    const chat = await Chat.findOneAndUpdate(
      { _id: chatId, userId },
      { 
        $push: { 
          messages: {
            role: message.role,
            content: message.content,
            timestamp: message.timestamp || new Date()
          }
        }
      },
      { new: true }
    ).exec();

    return chat;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to add message: ${error.message}`);
    }
    throw new Error('Failed to add message');
  }
}

/**
 * Update chat title
 */
export async function updateChatTitle(
  chatId: string, 
  userId: string, 
  title: string
): Promise<IChat | null> {
  try {
    const chat = await Chat.findOneAndUpdate(
      { _id: chatId, userId },
      { title },
      { new: true }
    ).exec();

    return chat;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to update chat title: ${error.message}`);
    }
    throw new Error('Failed to update chat title');
  }
}

/**
 * Delete a chat
 */
export async function deleteChat(chatId: string, userId: string): Promise<boolean> {
  try {
    const result = await Chat.deleteOne({ _id: chatId, userId }).exec();
    return result.deletedCount > 0;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to delete chat: ${error.message}`);
    }
    throw new Error('Failed to delete chat');
  }
}

/**
 * Save a complete chat conversation
 */
export async function saveChatConversation(
  userId: string,
  messages: ChatMessage[],
  title?: string,
  systemPrompt?: string
): Promise<IChat> {
  try {
    const chat = new Chat({
      userId,
      title: title || 'New Chat',
      systemPrompt: systemPrompt || config.defaultSystemPrompt,
      messages: messages.map(msg => ({
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp || new Date()
      }))
    });

    await chat.save();
    return chat;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to save chat: ${error.message}`);
    }
    throw new Error('Failed to save chat');
  }
}

/**
 * Update system prompt for a chat
 */
export async function updateChatSystemPrompt(
  chatId: string,
  userId: string,
  systemPrompt: string
): Promise<IChat | null> {
  try {
    const chat = await Chat.findOneAndUpdate(
      { _id: chatId, userId },
      { systemPrompt },
      { new: true }
    ).exec();

    return chat;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to update system prompt: ${error.message}`);
    }
    throw new Error('Failed to update system prompt');
  }
}

/**
 * Get system prompt for a chat
 */
export async function getChatSystemPrompt(
  chatId: string,
  userId: string
): Promise<string | null> {
  try {
    const chat = await Chat.findOne({ _id: chatId, userId }).select('systemPrompt').exec();
    return chat?.systemPrompt || null;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to get system prompt: ${error.message}`);
    }
    throw new Error('Failed to get system prompt');
  }
}
