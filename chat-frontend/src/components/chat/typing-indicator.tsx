'use client';

import { cn } from '@/lib/utils';
import { Avatar } from './avatar';

interface TypingIndicatorProps {
  className?: string;
}

export function TypingIndicator({ className }: TypingIndicatorProps) {
  return (
    <div className={cn("flex items-start gap-3 animate-in fade-in", className)}>
      <Avatar role="assistant" isLoading={true} />
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5 rounded-md bg-muted px-3 py-2.5">
          <span className="text-sm text-muted-foreground">Assistant is typing</span>
          <div className="flex items-center space-x-1 pl-1">
            <div className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground"></div>
            <div className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground"></div>
            <div className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
