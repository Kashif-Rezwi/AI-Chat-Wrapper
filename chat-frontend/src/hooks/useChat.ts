'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { useToast } from '@/hooks/use-toast';
import { streamChat } from '@/lib/api/client';
import { ChatMessage, StreamMetadata } from '@/types/chat';

interface UseChatOptions {
  initialMessages?: ChatMessage[];
  systemPrompt?: string;
  onError?: (error: Error) => void;
}

/**
 * Hook for managing chat state and interactions
 */
export function useChat({
  initialMessages = [],
  systemPrompt,
  onError,
}: UseChatOptions = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [usage, setUsage] = useState<StreamMetadata | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const { toast } = useToast();

  // Add a system prompt if provided and not already present
  useEffect(() => {
    if (systemPrompt && messages.length === 0) {
      setMessages([
        {
          id: nanoid(),
          role: 'system',
          content: systemPrompt,
          timestamp: new Date(),
        },
      ]);
    }
  }, [systemPrompt, messages.length]);

  /**
   * Send a user message and get AI response
   */
  const sendMessage = useCallback(
    async (content: string) => {
      // Don't allow empty messages
      if (!content.trim()) return;

      // Create a new user message
      const userMessage: ChatMessage = {
        id: nanoid(),
        role: 'user',
        content,
        timestamp: new Date(),
      };

      // Add user message to state optimistically
      setMessages((prev) => [...prev, userMessage]);

      // Prepare the placeholder for assistant message
      const assistantMessageId = nanoid();
      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };

      // Add placeholder assistant message
      setMessages((prev) => [...prev, assistantMessage]);
      setIsStreaming(true);
      setIsLoading(true);

      try {
        // Create new abort controller for this request
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        // Extract system prompt if present in messages
        const systemMessages = messages.filter(
          (message) => message.role === 'system'
        );
        const contextMessages = messages.filter(
          (message) => message.role !== 'system'
        );

        // Prepare messages for API request
        const messagesToSend = [
          ...systemMessages,
          ...contextMessages,
          userMessage,
        ];

        console.log('Sending chat request with messages:', messagesToSend.length);

        // Stream the chat response
        const stream = await streamChat({
          messages: messagesToSend,
          temperature: 0.7, // Default temperature
        });

        let lastContent = '';
        let hasContent = false;
        
        // Process the streamed response
        try {
          for await (const chunk of stream) {
            if (signal.aborted) {
              console.log('Stream aborted by user');
              break;
            }

            hasContent = true;

            // Only log when content has changed significantly
            if (chunk.content.length > lastContent.length + 10) {
              console.log('Received chunk:', { 
                contentLength: chunk.content.length,
                isDone: chunk.done,
                hasUsage: !!chunk.usage
              });
              lastContent = chunk.content;
            }

            // Update the assistant message
            setMessages((prev) => {
              const updatedMessages = [...prev];
              const lastMessage = updatedMessages[updatedMessages.length - 1];
              if (lastMessage && lastMessage.id === assistantMessageId) {
                lastMessage.content = chunk.content;
              }
              return updatedMessages;
            });

            // Store metadata if available
            if (chunk.usage) {
              setUsage(chunk.usage);
            }

            if (chunk.done) {
              console.log('Stream completed successfully');
              break;
            }
          }
        } catch (streamErr) {
          console.error('Error in stream processing:', streamErr);
          throw streamErr;
        }

        // If we didn't get any content, show a helpful message
        if (!hasContent) {
          setMessages((prev) => {
            const updatedMessages = [...prev];
            const lastMessage = updatedMessages[updatedMessages.length - 1];
            if (lastMessage && lastMessage.id === assistantMessageId) {
              lastMessage.content = 'The AI service is currently unavailable. Please check that the backend has proper AI provider keys configured (GROQ_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY).';
              lastMessage.role = 'system';
            }
            return updatedMessages;
          });
        }
      } catch (error) {
        // Handle errors
        console.error('Error in chat stream:', error);

        const errorMessage = error instanceof Error ? error.message : 'An error occurred';

        // Check if it's a backend streaming error
        const isBackendStreamingError = errorMessage.includes('Streaming failed');
        
        if (isBackendStreamingError) {
          toast({
            title: 'AI Service Unavailable',
            description: 'The AI service is currently experiencing issues. Please check the backend configuration.',
            variant: 'destructive',
          });
        } else {
          toast({
            title: 'Chat Error',
            description: errorMessage,
            variant: 'destructive',
          });
        }

        // Update the assistant message to show the error
        setMessages((prev) => {
          const updatedMessages = [...prev];
          const lastMessage = updatedMessages[updatedMessages.length - 1];
          if (lastMessage && lastMessage.id === assistantMessageId) {
            if (isBackendStreamingError) {
              lastMessage.content = `AI Service Error: The backend AI service is currently unavailable.\n\nThis usually means:\n- AI provider keys are not configured\n- AI provider service is down\n- Backend configuration issue\n\nPlease check the backend logs and ensure AI provider keys are properly set.`;
            } else {
              lastMessage.content = `Error: ${errorMessage}\n\nPlease try again or contact support if the issue persists.`;
            }
            lastMessage.role = 'system'; // Change to system message to indicate error
          }
          return updatedMessages;
        });

        // Propagate error to parent if callback provided
        if (onError && error instanceof Error) {
          onError(error);
        }
      } finally {
        setIsStreaming(false);
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    },
    [messages, toast, onError]
  );

  /**
   * Stop the current streaming response
   */
  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  }, []);

  /**
   * Clear all messages except system prompt
   */
  const clearMessages = useCallback(() => {
    // Keep system prompts when clearing messages
    const systemMessages = messages.filter((msg) => msg.role === 'system');
    setMessages(systemMessages);
    setUsage(null);
  }, []);

  /**
   * Update a specific message by id
   */
  const updateMessage = useCallback((id: string, content: string) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === id ? { ...msg, content } : msg))
    );
  }, []);

  /**
   * Remove a specific message by id
   */
  const removeMessage = useCallback((id: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== id));
  }, []);

  return {
    messages,
    isStreaming,
    isLoading,
    usage,
    sendMessage,
    stopStreaming,
    clearMessages,
    updateMessage,
    removeMessage,
  };
}