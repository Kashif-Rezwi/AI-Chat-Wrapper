/**
 * Message role types
 */
export type MessageRole = 'user' | 'assistant' | 'system';

/**
 * Chat message interface
 */
export interface ChatMessage {
  role: MessageRole;
  content: string;
}

/**
 * Chat request interface
 */
export interface ChatRequest {
  messages: ChatMessage[];
  temperature?: number;
}

/**
 * Usage statistics for a chat completion
 */
export interface Usage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/**
 * API response structure
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

/**
 * Error response from the API
 */
export interface ApiError {
  error: string;
  message?: string;
}

/**
 * Chat conversation interface
 */
export interface Chat {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

/**
 * User interface
 */
export interface User {
  id: string;
  name: string;
  email: string;
  image?: string;
}
