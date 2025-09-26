// Configuration management
import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

// Export clean configuration object
export const config = {
  // Server settings
  port: process.env.PORT || 3001,
  isDev: process.env.NODE_ENV === 'development',
  
  // Database settings
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/chat-backend',
  
  // JWT settings
  jwtSecret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  
  // AI settings
  groqApiKey: process.env.GROQ_API_KEY,
  openaiApiKey: process.env.OPENAI_API_KEY,
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  
  // Default Chat model configuration
  defaultChatModel: {
    provider: 'groq' as const,
    modelName: 'llama-3.1-8b-instant',
    apiKey: process.env.GROQ_API_KEY || '',
  },
  
  // Default system prompt
  defaultSystemPrompt: process.env.DEFAULT_SYSTEM_PROMPT || 'You are a helpful, knowledgeable, and friendly AI assistant. Provide accurate, helpful, and clear responses to user questions. Be concise but thorough in your explanations.',
  
  // CORS settings
  allowedOrigins: ['http://localhost:3000'],
};

export default config;
