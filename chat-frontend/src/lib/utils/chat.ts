import { Chat } from '@/types/chat';

/**
 * Extract chat ID from a chat object, handling both _id and id formats
 */
export function getChatId(chat: Chat | any): string | undefined {
  return chat._id || chat.id;
}

/**
 * Validate that a chat has a valid ID
 */
export function validateChatId(chat: Chat | any): boolean {
  const id = getChatId(chat);
  return !!id && typeof id === 'string' && id.length > 0;
}

/**
 * Get chat ID or throw an error if missing
 */
export function requireChatId(chat: Chat | any, operation = 'operation'): string {
  const id = getChatId(chat);
  if (!id) {
    throw new Error(`Chat ID is required for ${operation}. Chat object:`, chat);
  }
  return id;
}
