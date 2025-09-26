// Type definitions for our chat application
import type { Request } from 'express';

// A single message in a chat conversation
export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: Date;
}

// AI Provider types
export type AIProvider = 'groq' | 'openai' | 'anthropic';

// Model configuration
export interface ModelConfig {
  provider: AIProvider;
  modelName: string;
  apiKey: string;
}

// Request body when calling /api/chat
export interface ChatRequest {
  messages: ChatMessage[];
  temperature?: number; // How creative the AI should be (0-1)
  maxTokens?: number;   // Maximum length of response
  modelConfig?: ModelConfig; // Optional model configuration
  systemPrompt?: string; // Optional system prompt for this request
}

// Response from the AI service (for non-streaming)
export interface ChatResponse {
  text: string;
  model: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}

// Streaming response metadata
export interface StreamMetadata {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

// User types
export interface User {
  id: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

// Authentication types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

// Authenticated request interface
export interface AuthenticatedRequest extends Request {
  user?: User;
}

// Chat with user context
export interface ChatWithUser extends ChatRequest {
  userId?: string;
  chatId?: string;
}

// System prompt management
export interface SystemPromptRequest {
  systemPrompt: string;
}

export interface SystemPromptResponse {
  systemPrompt: string;
  updatedAt: Date;
}

// Standard API response format
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
