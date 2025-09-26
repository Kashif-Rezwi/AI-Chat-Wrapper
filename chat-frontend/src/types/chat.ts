/**
 * Chat message interface
 */
export interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}

/**
 * Chat interface representing a full conversation
 */
export interface Chat {
  _id: string;
  userId: string;
  title: string;
  messages: ChatMessage[];
  systemPrompt?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Metadata for streaming chat responses
 */
export interface StreamMetadata {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/**
 * Chat request payload for API
 */
export interface ChatRequest {
  messages: ChatMessage[];
  systemPrompt?: string;
  temperature?: number;
}

/**
 * Stream response chunk
 */
export interface StreamResponse {
  content: string;
  usage?: StreamMetadata;
  done: boolean;
}

/**
 * Chat creation request
 */
export interface CreateChatRequest {
  title?: string;
  systemPrompt?: string;
}

/**
 * Chat update request
 */
export interface UpdateChatRequest {
  title?: string;
  systemPrompt?: string;
}

/**
 * Chat list response
 */
export interface ChatListResponse {
  chats: Chat[];
  total: number;
}

/**
 * Chat group for organizing by date
 */
export interface ChatGroup {
  label: string;
  chats: Chat[];
}
