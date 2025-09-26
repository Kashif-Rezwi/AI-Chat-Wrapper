import { StreamMetadata } from '@/types/chat';

export interface StreamChunk {
  content: string;
  done: boolean;
  usage?: StreamMetadata;
  error?: string;
}

export interface StreamParserState {
  buffer: string;
  content: string;
  usage?: StreamMetadata;
  error?: string;
}

/**
 * Parser for streaming chat responses
 * Handles text chunks, metadata extraction, and error detection
 */
export class StreamParser {
  private state: StreamParserState = {
    buffer: '',
    content: '',
  };

  /**
   * Process a new chunk of data
   */
  processChunk(chunk: string): StreamChunk {
    this.state.buffer += chunk;
    
    // Check for completion markers
    if (this.state.buffer.includes('\n\n[USAGE]')) {
      return this.handleUsageMarker();
    }
    
    if (this.state.buffer.includes('\n\n[ERROR]')) {
      return this.handleErrorMarker();
    }

    // Update content with current buffer
    this.state.content = this.state.buffer;
    
    return {
      content: this.state.content,
      done: false,
    };
  }

  /**
   * Handle successful completion with usage metadata
   */
  private handleUsageMarker(): StreamChunk {
    const parts = this.state.buffer.split('\n\n[USAGE]');
    this.state.content = parts[0];
    
    try {
      const usageJson = parts[1].trim();
      this.state.usage = JSON.parse(usageJson) as StreamMetadata;
    } catch (e) {
      console.error('Error parsing usage JSON:', e);
    }
    
    return {
      content: this.state.content,
      usage: this.state.usage,
      done: true,
    };
  }

  /**
   * Handle error completion
   */
  private handleErrorMarker(): StreamChunk {
    const parts = this.state.buffer.split('\n\n[ERROR]');
    this.state.content = parts[0];
    
    try {
      const errorJson = parts[1].trim();
      const error = JSON.parse(errorJson);
      this.state.error = error.error || 'Streaming failed';
    } catch (e) {
      this.state.error = 'Error in stream response';
    }
    
    return {
      content: this.state.content,
      error: this.state.error,
      done: true,
    };
  }

  /**
   * Get current state
   */
  getState(): StreamParserState {
    return { ...this.state };
  }

  /**
   * Reset parser state
   */
  reset(): void {
    this.state = {
      buffer: '',
      content: '',
    };
  }
}

/**
 * Stream response handler with proper error handling and cleanup
 */
export async function* streamResponse(
  response: Response,
  abortController?: AbortController
): AsyncGenerator<StreamChunk> {
  if (!response.body) {
    throw new Error('Response body is null');
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const parser = new StreamParser();

  try {
    while (true) {
      // Check for abort signal
      if (abortController?.signal.aborted) {
        console.log('Stream aborted by user');
        break;
      }

      const { done, value } = await reader.read();
      
      if (done) {
        // Final chunk with current content
        const state = parser.getState();
        yield {
          content: state.content,
          usage: state.usage,
          done: true,
        };
        break;
      }
      
      const chunk = decoder.decode(value, { stream: true });
      const result = parser.processChunk(chunk);
      
      // Yield the processed chunk
      yield result;
      
      // If we hit an error or completion, stop streaming
      if (result.done || result.error) {
        break;
      }
    }
  } finally {
    // Always clean up the reader
    reader.releaseLock();
  }
}

/**
 * Retry configuration for streaming requests
 */
export interface RetryOptions {
  maxAttempts: number;
  baseDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
  retryableErrors?: string[];
}

/**
 * Default retry configuration
 */
export const DEFAULT_RETRY_OPTIONS: RetryOptions = {
  maxAttempts: 3,
  baseDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
  retryableErrors: ['NetworkError', 'TimeoutError', 'AbortError'],
};

/**
 * Execute function with exponential backoff retry
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const config = { ...DEFAULT_RETRY_OPTIONS, ...options };
  let lastError: Error = new Error('No attempts made');

  for (let attempt = 1; attempt <= config.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Unknown error');
      
      // Don't retry if it's the last attempt
      if (attempt === config.maxAttempts) {
        break;
      }
      
      // Check if error is retryable
      const isRetryable = config.retryableErrors?.some(errorType =>
        lastError.name.includes(errorType) || lastError.message.includes(errorType)
      ) ?? true;
      
      if (!isRetryable) {
        break;
      }
      
      // Calculate delay with exponential backoff
      const delay = Math.min(
        config.baseDelay * Math.pow(config.backoffMultiplier, attempt - 1),
        config.maxDelay
      );
      
      console.log(`Attempt ${attempt} failed, retrying in ${delay}ms:`, lastError.message);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}
