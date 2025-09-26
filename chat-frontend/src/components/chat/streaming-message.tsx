'use client';

import { useEffect, useState } from 'react';
import { MarkdownRenderer } from './markdown-renderer';
import { cn } from '@/lib/utils';

interface StreamingMessageProps {
  content: string;
  isStreaming: boolean;
  className?: string;
}

/**
 * Message component optimized for streaming content
 * Shows progressive content updates with smooth animations
 */
export function StreamingMessage({
  content,
  isStreaming,
  className,
}: StreamingMessageProps) {
  const [displayContent, setDisplayContent] = useState('');
  const [showCursor, setShowCursor] = useState(false);

  // Update display content when content changes
  useEffect(() => {
    if (content !== displayContent) {
      setDisplayContent(content);
    }
  }, [content, displayContent]);

  // Manage cursor visibility during streaming
  useEffect(() => {
    if (isStreaming) {
      setShowCursor(true);
      const interval = setInterval(() => {
        setShowCursor((prev) => !prev);
      }, 500);

      return () => clearInterval(interval);
    } else {
      setShowCursor(false);
    }
  }, [isStreaming]);

  return (
    <div className={cn('streaming-message', className)}>
      <div className="relative">
        <MarkdownRenderer content={displayContent} />
        
        {/* Streaming cursor */}
        {isStreaming && (
          <span
            className={cn(
              'inline-block w-2 h-5 ml-1 bg-primary rounded-sm transition-opacity duration-300',
              showCursor ? 'opacity-100' : 'opacity-0'
            )}
            aria-hidden="true"
          />
        )}
      </div>
      
      {/* Streaming indicator */}
      {isStreaming && (
        <div className="mt-2 flex items-center text-xs text-muted-foreground">
          <div className="flex space-x-1">
            <div className="w-1 h-1 bg-current rounded-full animate-pulse" />
            <div className="w-1 h-1 bg-current rounded-full animate-pulse animation-delay-100" />
            <div className="w-1 h-1 bg-current rounded-full animate-pulse animation-delay-200" />
          </div>
          <span className="ml-2">AI is responding...</span>
        </div>
      )}
    </div>
  );
}
