import { 
  ChatMessage, 
  ChatRequest, 
  ApiResponse 
} from '@/types';
import { StreamMetadata } from '@/types/chat';

/**
 * Base API URL from environment variable
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Generic fetch wrapper with error handling
 */
async function fetcher<T>(
  url: string, 
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_URL}${url}`, {
      ...options,
      credentials: 'include', // For cookie-based auth
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json();
      return {
        success: false,
        error: errorData.error || 'An unknown error occurred',
        message: errorData.message,
      };
    }

    const data = await response.json();
    return {
      success: true,
      data,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unknown error occurred',
    };
  }
}

/**
 * Check API health status
 */
export async function checkHealth() {
  return fetcher<{ status: string; uptime: number; environment: string }>(
    '/api/health'
  );
}

/**
 * Response chunk from streaming API
 */
export interface StreamResponse {
  content: string;
  usage?: StreamMetadata;
  done: boolean;
}

/**
 * Create an API route endpoint URL (proxying through our Next.js API)
 */
export function createApiUrl(endpoint: string): string {
  // Use our own Next.js API routes as proxies to the backend
  return `/api${endpoint}`;
}

/**
 * Stream chat completion from the API
 * 
 * Handles the backend's streaming format:
 * - Plain text chunks for content
 * - \n\n[USAGE]{...} for successful completion with token usage
 * - \n\n[ERROR]{...} for errors
 */
export async function streamChat(request: ChatRequest): Promise<AsyncIterable<StreamResponse>> {
  console.log('Sending chat request:', { 
    hasMessages: request.messages.length,
    firstUserMessage: request.messages.find(m => m.role === 'user')?.content.substring(0, 30) + '...'
  });

  try {
    // Use our Next.js API as a proxy to the backend
    const response = await fetch(createApiUrl('/chat'), {
      method: 'POST',
      credentials: 'include', // Important for sending cookies with auth token
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: request.messages,
        temperature: request.temperature || 0.7
      }),
    });

    console.log('Chat API response status:', response.status);

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        errorData = { error: `HTTP error ${response.status}` };
      }
      console.error('Chat request failed:', errorData);
      throw new Error(errorData.error || `Failed to fetch chat response: ${response.statusText}`);
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    // Return an async generator that processes the streaming response
    return {
      async *[Symbol.asyncIterator]() {
        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let content = '';
        let usage: StreamMetadata | undefined;
        
        try {
          while (true) {
            const { done, value } = await reader.read();
            
            if (done) {
              // Final yield with complete content
              yield { content, usage, done: true };
              return;
            }
            
            // Add the decoded value to our buffer
            const chunk = decoder.decode(value, { stream: true });
            console.log('Received chunk of size:', chunk.length);
            buffer += chunk;
            
            // Check for completion markers
            if (buffer.includes('\n\n[USAGE]')) {
              const parts = buffer.split('\n\n[USAGE]');
              content = parts[0];
              
              try {
                const usageJson = parts[1].trim();
                usage = JSON.parse(usageJson);
                console.log('Parsed usage metadata:', usage);
              } catch (e) {
                console.error('Error parsing usage JSON:', e);
              }
              
              yield { content, usage, done: true };
              return;
            }
            
            // Check for error markers
            if (buffer.includes('\n\n[ERROR]')) {
              const parts = buffer.split('\n\n[ERROR]');
              content = parts[0];
              
              try {
                const errorJson = parts[1].trim();
                const error = JSON.parse(errorJson);
                console.error('Backend streaming error:', error);
                throw new Error(error.error || 'Streaming failed');
              } catch (parseError) {
                console.error('Error parsing error JSON:', parseError);
                throw new Error('Error in stream response');
              }
            }

            // Update content with current buffer for streaming UI updates
            content = buffer;
            
            yield { content, done: false };
          }
        } finally {
          reader.releaseLock();
        }
      }
    };
    
  } catch (error) {
    console.error('Chat stream error:', error);
    throw error;
  }
}