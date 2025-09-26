'use client';

import { ArrowRight, MessageSquareText, LightbulbIcon, Code2, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ExamplePrompt {
  title: string;
  prompt: string;
  icon?: React.ReactNode;
}

interface EmptyStateProps {
  onPromptSelect: (prompt: string) => void;
  className?: string;
}

export function EmptyState({ onPromptSelect, className }: EmptyStateProps) {
  // Example prompts for users to try
  const examplePrompts: ExamplePrompt[] = [
    {
      title: 'Explain quantum computing',
      prompt: 'Explain quantum computing in simple terms',
      icon: <Bot className="h-4 w-4" />,
    },
    {
      title: 'Creative writing',
      prompt: 'Write a short story about a robot learning to feel emotions',
      icon: <LightbulbIcon className="h-4 w-4" />,
    },
    {
      title: 'Code example',
      prompt: 'Write a JavaScript function that sorts an array of objects by a specific property',
      icon: <Code2 className="h-4 w-4" />,
    },
  ];

  const handlePromptClick = (prompt: string) => {
    onPromptSelect(prompt);
  };

  return (
    <div className={cn("flex flex-1 flex-col items-center justify-center px-4 py-12", className)}>
      <MessageSquareText className="h-12 w-12 text-primary mb-4" />
      <h2 className="text-2xl font-bold tracking-tight mb-2">How can I help you today?</h2>
      <p className="text-muted-foreground text-center max-w-md mb-8">
        I'm an AI assistant ready to help with information, creative content, coding, and more.
      </p>
      
      <div className="grid w-full max-w-md gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2">
        {examplePrompts.map((item) => (
          <Button
            key={item.title}
            variant="outline"
            className="h-auto flex items-center justify-start gap-3 p-4 hover:bg-muted"
            onClick={() => handlePromptClick(item.prompt)}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border bg-background">
              {item.icon || <MessageSquareText className="h-4 w-4" />}
            </span>
            <div className="flex flex-col items-start text-left">
              <span className="font-medium">{item.title}</span>
              <span className="text-xs text-muted-foreground line-clamp-1">{item.prompt}</span>
            </div>
            <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground" />
          </Button>
        ))}
      </div>
      
      <div className="mt-8 text-center">
        <p className="text-xs text-muted-foreground">
          <span className="font-medium">Tip:</span> You can use{" "}
          <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            <span>⌘</span>K
          </kbd>
          {" "}to start a new chat
        </p>
      </div>
    </div>
  );
}
