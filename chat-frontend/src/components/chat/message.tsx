'use client';

import { format } from 'date-fns';
import { ChatMessage } from '@/types/chat';
import { Avatar } from './avatar';
import { MarkdownRenderer } from './markdown-renderer';
import { cn } from '@/lib/utils';

interface MessageProps {
  message: ChatMessage;
  isLast?: boolean;
  className?: string;
  userEmail?: string;
}

export function Message({ message, isLast, className, userEmail }: MessageProps) {
  const isUser = message.role === 'user';
  const timestamp = message.timestamp 
    ? format(new Date(message.timestamp), 'h:mm a')
    : '';
  
  // Only show markdown for assistant messages
  const showMarkdown = message.role === 'assistant';

  return (
    <div 
      className={cn(
        "group relative py-3 transition-all message-appear",
        isUser ? "items-end" : "",
        className
      )}
    >
      <div className={cn(
        "flex w-full items-start gap-3",
        isUser && "flex-row-reverse"
      )}>
        {/* Avatar */}
        <Avatar 
          role={message.role} 
          isLoading={isLast && message.role === 'assistant' && !message.content.trim()}
          name={isUser ? userEmail : undefined}
        />
        
        {/* Message Content */}
        <div className={cn(
          "flex flex-col",
          isUser ? "items-end" : "items-start",
          "max-w-3xl"
        )}>
          {/* Message Bubble */}
          <div 
            className={cn(
              "rounded-lg px-4 py-3",
              isUser 
                ? "bg-primary text-primary-foreground" 
                : "bg-muted"
            )}
          >
            {showMarkdown ? (
              <MarkdownRenderer content={message.content} />
            ) : (
              <p className="whitespace-pre-wrap break-words">{message.content}</p>
            )}
          </div>
          
          {/* Timestamp (visible on hover) */}
          {timestamp && (
            <span 
              className="text-xs text-muted-foreground mt-1 opacity-0 transition-opacity group-hover:opacity-100"
            >
              {timestamp}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
