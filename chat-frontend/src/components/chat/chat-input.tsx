'use client';

import { useState, useRef, useEffect, KeyboardEvent, ChangeEvent } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface ChatInputProps {
  onSend: (content: string) => void;
  isLoading?: boolean;
  disabled?: boolean;
  placeholder?: string;
  maxLength?: number;
  className?: string;
}

export function ChatInput({
  onSend,
  isLoading = false,
  disabled = false,
  placeholder = 'Type a message...',
  maxLength = 4000,
  className,
}: ChatInputProps) {
  const [content, setContent] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Auto-resize textarea as content grows
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    
    // Reset height to auto to get the correct scrollHeight
    textarea.style.height = 'auto';
    
    // Set new height based on scrollHeight (with max height limit)
    const newHeight = Math.min(textarea.scrollHeight, 200);
    textarea.style.height = `${newHeight}px`;
  }, [content]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    
    // Enforce maxLength if provided
    if (maxLength && value.length > maxLength) {
      return;
    }
    
    setContent(value);
  };

  const handleSend = () => {
    if (!content.trim() || isLoading || disabled) return;
    
    onSend(content.trim());
    setContent('');
    
    // Focus back on textarea after sending
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Send on Enter (without Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div 
      className={cn(
        "relative flex w-full items-end gap-2 border-t bg-background p-4",
        className
      )}
    >
      <Textarea
        ref={textareaRef}
        value={content}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        placeholder={isLoading ? 'Assistant is responding...' : placeholder}
        disabled={isLoading || disabled}
        className="min-h-[50px] w-full resize-none rounded-md border border-input bg-background px-3 py-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        rows={1}
      />
      
      <Button
        size="icon"
        type="button"
        disabled={!content.trim() || isLoading || disabled}
        onClick={handleSend}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Send className="h-4 w-4" />
        )}
        <span className="sr-only">Send message</span>
      </Button>
      
      {/* Character limit indicator */}
      {maxLength && content.length > maxLength * 0.8 && (
        <div 
          className={cn(
            "absolute bottom-1 right-14 text-xs",
            content.length > maxLength * 0.95 ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {content.length}/{maxLength}
        </div>
      )}
    </div>
  );
}
