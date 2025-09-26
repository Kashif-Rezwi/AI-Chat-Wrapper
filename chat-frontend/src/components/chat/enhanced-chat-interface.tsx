'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { useChatStream } from '@/hooks/useChatStream';
import { useNetworkQuality } from '@/hooks/useNetworkQuality';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { ChatHeader } from './chat-header';
import { StreamingMessage } from './streaming-message';
import { ConnectionStatus } from './connection-status';
import { UsageDisplay } from './usage-display';
import { StreamError } from './stream-error';
import { Avatar } from './avatar';
import { EmptyState } from './empty-state';
import { TypingIndicator } from './typing-indicator';
import { Send, Square, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ChatMessage } from '@/types/chat';

interface EnhancedChatInterfaceProps {
  chatId?: string;
  initialTitle?: string;
  initialMessages?: ChatMessage[];
  systemPrompt?: string;
  className?: string;
}

/**
 * Enhanced chat interface with robust streaming, error handling, and UX improvements
 */
export function EnhancedChatInterface({
  chatId,
  initialTitle = 'New Chat',
  initialMessages = [],
  systemPrompt,
  className,
}: EnhancedChatInterfaceProps) {
  console.log('[EnhancedChatInterface] Initialized with:', {
    chatId,
    initialTitle,
    messageCount: initialMessages.length,
    hasSystemPrompt: !!systemPrompt,
    sampleMessage: initialMessages[0]?.content?.substring(0, 50) + '...' || 'No messages'
  });
  const { user } = useAuth();
  const [input, setInput] = useState('');
  const [title, setTitle] = useState(initialTitle);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Chat streaming hook
  const {
    messages,
    streamMessage,
    cancelStream,
    clearMessages,
    retryLastMessage,
    isStreaming,
    streamingMessageId,
    error: streamError,
    usage,
    canCancel,
  } = useChatStream({
    initialMessages,
    systemPrompt,
  });


  // Network quality monitoring
  const { quality, isOnline, latency, isGoodForStreaming, getQualityDescription } =
    useNetworkQuality({
      checkInterval: 60000, // Check every minute instead of 30 seconds
      enabled: true,
    });


  // Auto-scroll to bottom during streaming
  useEffect(() => {
    if (isStreaming && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isStreaming]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onSend: () => {
      if (input.trim() && !isStreaming) {
        handleSend();
      }
    },
    onClear: () => {
      if (!isStreaming) {
        clearMessages();
        setInput('');
      }
    },
    onNewChat: () => {
      if (!isStreaming) {
        clearMessages();
        setInput('');
        setTitle('New Chat');
      }
    },
    onCancel: () => {
      if (canCancel) {
        cancelStream();
      }
    },
    disabled: false,
  });

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;

    const content = input.trim();
    setInput('');

    // Update title for new chats
    if (title === 'New Chat' && !chatId) {
      const shortTitle = content.split(' ').slice(0, 5).join(' ');
      setTitle(shortTitle.length < content.length ? `${shortTitle}...` : shortTitle);
    }

    await streamMessage(content, chatId);
  };

  const handleCancel = () => {
    if (canCancel) {
      cancelStream();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handlePromptSelect = (prompt: string) => {
    setInput(prompt);
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const nonSystemMessages = messages.filter((msg) => msg.role !== 'system');
  const hasMessages = nonSystemMessages.length > 0;

  return (
    <div className={cn('flex h-full flex-col', className)}>
      {/* Header */}
      <ChatHeader
        title={title}
        isDefaultTitle={title === 'New Chat'}
        showModelInfo={true}
        onEditTitle={() => {
          // Title editing functionality would go here
        }}
      />

      {/* Connection status (only shown when there are issues) */}
      {quality === 'poor' || quality === 'offline' ? (
        <div className="px-4 py-2">
          <ConnectionStatus />
        </div>
      ) : null}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-2 space-y-4">
        {!hasMessages ? (
          <EmptyState onPromptSelect={handlePromptSelect} />
        ) : (
          <>
            {nonSystemMessages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3',
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                {message.role === 'assistant' && (
                  <Avatar role="assistant" className="mt-1" />
                )}

                <div
                  className={cn(
                    'max-w-[80%] rounded-lg px-4 py-2',
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  )}
                >
                  {message.role === 'assistant' ? (
                    <StreamingMessage
                      content={message.content}
                      isStreaming={isStreaming && message.id === streamingMessageId}
                    />
                  ) : (
                    <div className="whitespace-pre-wrap">{message.content}</div>
                  )}

                  {/* Timestamp */}
                  <div className="mt-2 text-xs opacity-70">
                    {message.timestamp ? new Date(message.timestamp).toLocaleTimeString() : ''}
                  </div>
                </div>

                {message.role === 'user' && (
                  <Avatar role="user" className="mt-1" />
                )}
              </div>
            ))}

            {/* Typing indicator */}
            {isStreaming && (
              <div className="flex gap-3 justify-start">
                <Avatar role="assistant" className="mt-1" />
                <TypingIndicator />
              </div>
            )}

            {/* Usage display */}
            {usage && !isStreaming && (
              <div className="flex justify-center">
                <UsageDisplay usage={usage} className="max-w-md" />
              </div>
            )}

            {/* Stream error */}
            {streamError && !isStreaming && (
              <div className="flex justify-center">
                <StreamError
                  error={streamError}
                  onRetry={retryLastMessage}
                  className="max-w-md"
                />
              </div>
            )}
          </>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t bg-background p-4">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                isStreaming
                  ? 'AI is responding...'
                  : 'Type a message...'
              }
              disabled={isStreaming}
              className="min-h-[44px] max-h-32 resize-none pr-12"
              rows={1}
            />

            {/* Character count (optional) */}
            {input.length > 100 && (
              <div className="absolute bottom-2 right-2 text-xs text-muted-foreground">
                {input.length}
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-1">
            {isStreaming && canCancel ? (
              <Button
                onClick={handleCancel}
                variant="outline"
                size="sm"
                className="h-11"
              >
                <Square className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                onClick={handleSend}
                disabled={!input.trim() || isStreaming}
                size="sm"
                className="h-11"
              >
                <Send className="h-4 w-4" />
              </Button>
            )}

            {/* Retry button for errors */}
            {streamError && !isStreaming && (
              <Button
                onClick={retryLastMessage}
                variant="ghost"
                size="sm"
                className="h-11"
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Input hints */}
        <div className="mt-2 flex justify-between text-xs text-muted-foreground">
          <span>Press Enter to send, Shift+Enter for new line</span>
          {isStreaming && <span>Press Escape to cancel</span>}
        </div>
      </div>
    </div>
  );
}
