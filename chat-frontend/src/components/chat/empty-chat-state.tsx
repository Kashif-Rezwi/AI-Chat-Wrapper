'use client';

import { MessageSquare, Plus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateChat } from '@/hooks/useChats';

const SUGGESTED_PROMPTS = [
  'Explain quantum computing',
  'Write a Python function',
  'Plan a weekend trip',
  'Brainstorm startup ideas',
];

export function EmptyChatState() {
  const createChatMutation = useCreateChat();

  const handleCreateChat = (title?: string) => {
    createChatMutation.mutate({
      title: title || 'New Chat',
    });
  };

  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-4">
      {/* Icon */}
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
        <MessageSquare className="w-8 h-8 text-muted-foreground" />
      </div>

      {/* Title */}
      <h3 className="text-lg font-semibold mb-2">No chats yet</h3>
      
      {/* Description */}
      <p className="text-sm text-muted-foreground mb-6 max-w-sm">
        Start your first conversation and it will appear here. Your chat history will be saved for future reference.
      </p>

      {/* Create First Chat Button */}
      <Button
        onClick={() => handleCreateChat()}
        disabled={createChatMutation.isPending}
        className="mb-6"
      >
        <Plus className="mr-2 h-4 w-4" />
        Start your first chat
      </Button>

      {/* Suggested Prompts */}
      <div className="w-full max-w-sm space-y-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
          <Sparkles className="h-3 w-3" />
          <span>Try these prompts</span>
        </div>
        
        {SUGGESTED_PROMPTS.map((prompt, index) => (
          <Button
            key={index}
            variant="ghost"
            size="sm"
            onClick={() => handleCreateChat(prompt)}
            disabled={createChatMutation.isPending}
            className="w-full justify-start text-xs h-8 text-muted-foreground hover:text-foreground"
          >
            {prompt}
          </Button>
        ))}
      </div>
    </div>
  );
}
