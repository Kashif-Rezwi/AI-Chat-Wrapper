'use client';

import { PencilIcon, Settings, Sparkles } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ChatHeaderProps {
  title?: string;
  onEditTitle?: () => void;
  onSettings?: () => void;
  className?: string;
  showModelInfo?: boolean;
  isDefaultTitle?: boolean;
}

export function ChatHeader({
  title = 'New Chat',
  onEditTitle,
  onSettings,
  className,
  showModelInfo = true,
  isDefaultTitle = true,
}: ChatHeaderProps) {
  return (
    <header 
      className={cn(
        "flex h-12 items-center justify-between border-b px-4",
        className
      )}
    >
      <div className="flex items-center gap-2">
        <h2 className="text-sm font-medium line-clamp-1">
          {title}
        </h2>
        {onEditTitle && (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={onEditTitle}
          >
            <PencilIcon className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="sr-only">Edit title</span>
          </Button>
        )}
        {isDefaultTitle && (
          <span className="text-xs text-muted-foreground">(default)</span>
        )}
      </div>
      
      <div className="flex items-center gap-2">
        {/* Model info indicator */}
        {showModelInfo && (
          <div className="flex items-center text-xs text-muted-foreground">
            <Sparkles className="mr-1 h-3 w-3" />
            <span>GPT-3.5</span>
          </div>
        )}
        
        {/* Settings dropdown */}
        {onSettings && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Settings className="h-4 w-4" />
                <span className="sr-only">Chat settings</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onSettings}>
                Chat settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onEditTitle}>
                Rename chat
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
