'use client';

import { Plus, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateChat } from '@/hooks/useChats';

interface NewChatButtonProps {
  className?: string;
}

export function NewChatButton({ className }: NewChatButtonProps) {
  const createChatMutation = useCreateChat();

  const handleNewChat = () => {
    createChatMutation.mutate({
      title: 'New Chat',
    });
  };

  return (
    <Button
      onClick={handleNewChat}
      disabled={createChatMutation.isPending}
      className={className}
      size="sm"
      variant="default"
    >
      {createChatMutation.isPending ? (
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      ) : (
        <Plus className="mr-2 h-4 w-4" />
      )}
      New Chat
      <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
        <span className="text-xs">⌘</span>K
      </kbd>
    </Button>
  );
}
