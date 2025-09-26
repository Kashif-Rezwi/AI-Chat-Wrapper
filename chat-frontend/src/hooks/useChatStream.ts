'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { useToast } from '@/hooks/use-toast';
import { streamResponse, withRetry, DEFAULT_RETRY_OPTIONS } from '@/lib/streaming';
import { ChatMessage, StreamMetadata } from '@/types/chat';

export interface StreamingState {
  isStreaming: boolean;
  streamingMessageId: string | null;
  error: string | null;
  usage: StreamMetadata | null;
  canCancel: boolean;
}

interface UseChatStreamOptions {
  initialMessages?: ChatMessage[];
  systemPrompt?: string;
  onError?: (error: Error) => void;
  enableRetry?: boolean;
  retryOptions?: Partial<typeof DEFAULT_RETRY_OPTIONS>;
}

/**
 * Enhanced chat hook with robust streaming support
 */
export function useChatStream({
  initialMessages = [],
  systemPrompt,
  onError,
  enableRetry = true,
  retryOptions = {},
}: UseChatStreamOptions = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [streamingState, setStreamingState] = useState<StreamingState>({
    isStreaming: false,
    streamingMessageId: null,
    error: null,
    usage: null,
    canCancel: false,
  });

  const abortControllerRef = useRef<AbortController | null>(null);
  const { toast } = useToast();

  // Add system prompt if provided and not already present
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
   * Stream a message with proper error handling and retry logic
   */
  const streamMessage = useCallback(
    async (content: string, chatId?: string) => {
      // Don't allow empty messages
      if (!content.trim()) return;

      // Don't allow new messages while streaming
      if (streamingState.isStreaming) {
        toast({
          title: 'Please wait',
          description: 'Please wait for the current response to complete.',
          variant: 'default',
        });
        return;
      }

      // Create user message
      const userMessage: ChatMessage = {
        id: nanoid(),
        role: 'user',
        content,
        timestamp: new Date(),
      };

      // Create placeholder assistant message
      const assistantMessageId = nanoid();
      const assistantMessage: ChatMessage = {
        id: assistantMessageId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };

      // Add messages optimistically
      setMessages((prev) => [...prev, userMessage, assistantMessage]);

      // Update streaming state
      setStreamingState({
        isStreaming: true,
        streamingMessageId: assistantMessageId,
        error: null,
        usage: null,
        canCancel: true,
      });

      try {
        // Create abort controller for cancellation
        abortControllerRef.current = new AbortController();

        // Prepare messages for API request
        const contextMessages = messages.filter((msg) => msg.role !== 'system');
        const systemMessages = messages.filter((msg) => msg.role === 'system');
        const messagesToSend = [...systemMessages, ...contextMessages, userMessage];

        const streamRequest = async () => {
          const response = await fetch('/api/chat', {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              messages: messagesToSend,
              temperature: 0.7,
              chatId,
            }),
            signal: abortControllerRef.current?.signal,
          });

          if (!response.ok) {
            let errorData;
            try {
              errorData = await response.json();
            } catch {
              errorData = { error: `HTTP error ${response.status}` };
            }
            throw new Error(errorData.error || `Request failed: ${response.statusText}`);
          }

          return response;
        };

        // Execute with retry if enabled
        const response = enableRetry
          ? await withRetry(streamRequest, retryOptions)
          : await streamRequest();

        // Process streaming response
        let hasContent = false;
        for await (const chunk of streamResponse(response, abortControllerRef.current)) {
          // Check if cancelled
          if (abortControllerRef.current?.signal.aborted) {
            break;
          }

          hasContent = true;

          // Update the assistant message with streaming content
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? { ...msg, content: chunk.content }
                : msg
            )
          );

          // Update streaming state with usage info
          if (chunk.usage) {
            setStreamingState((prev) => ({
              ...prev,
              usage: chunk.usage || null,
            }));
          }

          // Handle errors
          if (chunk.error) {
            throw new Error(chunk.error);
          }

          // Stream completed successfully
          if (chunk.done) {
            break;
          }
        }

        // If no content was received, show error
        if (!hasContent && !abortControllerRef.current?.signal.aborted) {
          throw new Error('No response received from the server');
        }

      } catch (error) {
        console.error('Error in chat stream:', error);

        const errorMessage = error instanceof Error ? error.message : 'An error occurred';
        const isAborted = error instanceof Error && error.name === 'AbortError';

        if (!isAborted) {
          // Update streaming state with error
          setStreamingState((prev) => ({
            ...prev,
            error: errorMessage,
          }));

          // Show error toast
          const isBackendError = errorMessage.includes('Streaming failed');
          toast({
            title: isBackendError ? 'AI Service Unavailable' : 'Chat Error',
            description: isBackendError
              ? 'The AI service is currently experiencing issues.'
              : errorMessage,
            variant: 'destructive',
          });

          // Update assistant message with error
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantMessageId
                ? {
                    ...msg,
                    content: isBackendError
                      ? 'AI Service Error: The backend AI service is currently unavailable. Please check the backend configuration and try again.'
                      : `Error: ${errorMessage}`,
                    role: 'system' as const,
                  }
                : msg
            )
          );

          // Propagate error
          if (onError) {
            onError(error instanceof Error ? error : new Error(errorMessage));
          }
        }
      } finally {
        // Reset streaming state
        setStreamingState({
          isStreaming: false,
          streamingMessageId: null,
          error: null,
          usage: streamingState.usage, // Keep usage info
          canCancel: false,
        });

        abortControllerRef.current = null;
      }
    },
    [messages, streamingState.isStreaming, toast, onError, enableRetry, retryOptions]
  );

  /**
   * Cancel ongoing stream
   */
  const cancelStream = useCallback(() => {
    if (abortControllerRef.current && streamingState.canCancel) {
      abortControllerRef.current.abort();
      
      toast({
        title: 'Response Cancelled',
        description: 'The AI response was cancelled. Partial content has been kept.',
        variant: 'default',
      });

      // Update streaming state
      setStreamingState((prev) => ({
        ...prev,
        isStreaming: false,
        canCancel: false,
      }));
    }
  }, [streamingState.canCancel, toast]);

  /**
   * Clear all messages except system prompt
   */
  const clearMessages = useCallback(() => {
    const systemMessages = messages.filter((msg) => msg.role === 'system');
    setMessages(systemMessages);
    setStreamingState({
      isStreaming: false,
      streamingMessageId: null,
      error: null,
      usage: null,
      canCancel: false,
    });
  }, [messages]);

  /**
   * Update a specific message
   */
  const updateMessage = useCallback((id: string, content: string) => {
    setMessages((prev) =>
      prev.map((msg) => (msg.id === id ? { ...msg, content } : msg))
    );
  }, []);

  /**
   * Remove a specific message
   */
  const removeMessage = useCallback((id: string) => {
    setMessages((prev) => prev.filter((msg) => msg.id !== id));
  }, []);

  /**
   * Retry last message (useful for error recovery)
   */
  const retryLastMessage = useCallback(() => {
    const lastUserMessage = messages
      .slice()
      .reverse()
      .find((msg) => msg.role === 'user');

    if (lastUserMessage && !streamingState.isStreaming) {
      // Remove the last assistant message if it's an error
      const lastMessage = messages[messages.length - 1];
      if (lastMessage && lastMessage.role === 'system') {
        setMessages((prev) => prev.slice(0, -1));
      }

      // Retry with the last user message
      streamMessage(lastUserMessage.content);
    }
  }, [messages, streamingState.isStreaming, streamMessage]);

  return {
    messages,
    streamMessage,
    cancelStream,
    clearMessages,
    updateMessage,
    removeMessage,
    retryLastMessage,
    ...streamingState,
  };
}
