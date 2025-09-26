'use client';

import { MessageSquare, Plus, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateChat } from '@/hooks/useChats';

const WELCOME_PROMPTS = [
  'Explain quantum computing in simple terms',
  'Write a Python function to sort a list',
  'Help me plan a weekend trip to Paris',
  'Brainstorm creative startup ideas',
  'Review my resume for a software engineer role',
  'Create a workout plan for beginners',
];

export default function ChatPage() {
  const createChatMutation = useCreateChat();

  const handleCreateChat = (title?: string) => {
    createChatMutation.mutate({
      title: title || 'New Chat',
    });
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center">
      {/* Welcome Icon */}
      <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-6">
        <MessageSquare className="w-10 h-10 text-primary" />
      </div>

      {/* Welcome Message */}
      <h1 className="text-3xl font-bold mb-2">Welcome to ChatGPT Clone</h1>
      <p className="text-muted-foreground text-lg mb-8 max-w-2xl">
        Start a conversation with AI. Ask questions, get help with coding, writing, analysis, and more.
      </p>

      {/* Quick Start Button */}
      <Button
        onClick={() => handleCreateChat()}
        disabled={createChatMutation.isPending}
        size="lg"
        className="mb-12"
      >
        <Plus className="mr-2 h-5 w-5" />
        Start New Chat
      </Button>

      {/* Suggested Prompts */}
      <div className="w-full max-w-4xl">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-6">
          <Sparkles className="h-4 w-4" />
          <span>Try these conversation starters</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {WELCOME_PROMPTS.map((prompt, index) => (
            <Button
              key={index}
              variant="outline"
              onClick={() => handleCreateChat(prompt)}
              disabled={createChatMutation.isPending}
              className="h-auto p-4 text-left justify-start hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <span className="text-sm leading-relaxed">{prompt}</span>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Keyboard Shortcut Hint */}
      <div className="mt-12 text-xs text-muted-foreground">
        <kbd className="px-2 py-1 bg-muted rounded text-xs">⌘ K</kbd> to create a new chat
      </div>
    </div>
  );
}