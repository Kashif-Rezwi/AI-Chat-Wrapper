'use client';

import { useRef, useEffect } from 'react';
import { ChatMessage } from '@/types/chat';
import { Message } from './message';
import { TypingIndicator } from './typing-indicator';
import { EmptyState } from './empty-state';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface MessageListProps {
  messages: ChatMessage[];
  isLoading?: boolean;
  isStreaming?: boolean;
  userEmail?: string;
  onPromptSelect?: (prompt: string) => void;
  className?: string;
}

export function MessageList({
  messages,
  isLoading,
  isStreaming,
  userEmail,
  onPromptSelect,
  className,
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current && (messages.length > 0 || isStreaming)) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isStreaming]);

  // Show empty state when no messages and not loading
  if (messages.length === 0 && !isLoading) {
    return (
      <div 
        className={cn(
          "flex-1 overflow-y-auto", 
          className
        )}
      >
        {onPromptSelect ? (
          <EmptyState onPromptSelect={onPromptSelect} />
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-center text-muted-foreground">
              No messages yet. Start a conversation!
            </p>
          </div>
        )}
      </div>
    );
  }

  // Show loading skeleton
  if (isLoading && messages.length === 0) {
    return (
      <div 
        className={cn(
          "flex-1 overflow-y-auto px-4 py-4", 
          className
        )}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <Skeleton className="h-8 w-8 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-10 w-[250px]" />
              <Skeleton className="h-4 w-[400px]" />
            </div>
          </div>
          
          <div className="flex items-start justify-end gap-3">
            <div className="space-y-2">
              <Skeleton className="h-10 w-[200px] ml-auto" />
            </div>
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("flex-1 overflow-y-auto px-4 py-4", className)}>
      <div className="space-y-6 pb-4">
        {messages.map((message, index) => (
          <Message
            key={message.id || index}
            message={message}
            isLast={index === messages.length - 1}
            userEmail={userEmail}
          />
        ))}
        
        {/* Typing indicator */}
        {isStreaming && <TypingIndicator />}
        
        {/* Empty div for auto-scrolling */}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}
