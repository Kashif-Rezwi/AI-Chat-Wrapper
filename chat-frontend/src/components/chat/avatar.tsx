'use client';

import { useMemo } from 'react';
import { User, Bot, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AvatarProps {
  role: 'user' | 'assistant' | 'system';
  isLoading?: boolean;
  name?: string;
  className?: string;
}

export function Avatar({ role, isLoading, name, className }: AvatarProps) {
  // Extract initials from name for user avatars
  const initials = useMemo(() => {
    if (!name || role !== 'user') return '';
    
    return name
      .split(' ')
      .map(part => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  }, [name, role]);

  if (role === 'user') {
    return (
      <div 
        className={cn(
          "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full bg-primary text-primary-foreground",
          className
        )}
      >
        {initials || <User className="h-5 w-5" />}
      </div>
    );
  }

  if (role === 'assistant') {
    return (
      <div 
        className={cn(
          "flex h-8 w-8 shrink-0 select-none items-center justify-center rounded-full bg-muted",
          className
        )}
      >
        {isLoading ? (
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        ) : (
          <Bot className="h-5 w-5 text-muted-foreground" />
        )}
      </div>
    );
  }

  // System messages typically don't have avatars
  return null;
}
