// AI service - handles communication with AI providers
import { streamText } from 'ai';
import type { ChatRequest, ChatResponse, ChatMessage } from '../../types/index.js';
import config from '../../config/index.js';
import createAIProvider from '../../utils/createAIProvider.js';

/**
 * Generate a streaming chat response using any supported AI provider
 * This function takes user messages and returns a streaming AI response
 */
export function generateChatResponse(request: ChatRequest) {
  const modelConfig = config.defaultChatModel;
  try {
    // Create the appropriate provider
    const provider = createAIProvider(modelConfig.provider, modelConfig.apiKey);
    
    // Create the model instance
    const model = provider(modelConfig.modelName);

    // Prepare messages with system prompt if provided
    const messages = prepareMessagesWithSystemPrompt(request.messages, request.systemPrompt);

    // Call the AI with the user's messages using streamText
    const result = streamText({
      model: model,
      messages: messages,
      temperature: request.temperature || 0.7,
      maxOutputTokens: request.maxTokens || 1000,
    });

    console.log(`✅ AI streaming response initiated using ${modelConfig.provider}/${modelConfig.modelName}`);
    return result;

  } catch (error) {
    console.error('❌ AI generation failed:', error);
    
    // Handle common errors
    if (error instanceof Error) {
      if (error.message.includes('API key') || error.message.includes('authentication')) {
        throw new Error(`Invalid or missing ${modelConfig.provider} API key. Please check your environment variables.`);
      }
      if (error.message.includes('rate limit')) {
        throw new Error('Too many requests. Please wait a moment before trying again');
      }
      if (error.message.includes('model')) {
        throw new Error(`Model ${modelConfig.modelName} is not available for ${modelConfig.provider}`);
      }
    }
    
    throw new Error('AI service is temporarily unavailable. Please try again later.');
  }
}

/**
 * Prepare messages with system prompt
 * Adds system prompt as the first message if provided and not already present
 * Uses default system prompt if none provided
 */
function prepareMessagesWithSystemPrompt(messages: ChatMessage[], systemPrompt?: string): ChatMessage[] {
  // Use provided system prompt or fall back to default
  const effectiveSystemPrompt = (systemPrompt && systemPrompt.trim() !== '') 
    ? systemPrompt 
    : config.defaultSystemPrompt;

  // Check if first message is already a system message
  if (messages.length > 0 && messages[0].role === 'system') {
    // Replace existing system message
    return [
      { ...messages[0], content: effectiveSystemPrompt },
      ...messages.slice(1)
    ];
  }

  // Add system prompt as first message
  return [
    {
      role: 'system',
      content: effectiveSystemPrompt,
      timestamp: new Date()
    },
    ...messages
  ];
}
