'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CodeBlockProps {
  language: string;
  value: string;
  className?: string;
}

export function CodeBlock({ language, value, className }: CodeBlockProps) {
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy code to clipboard:', error);
    }
  };

  return (
    <div className={cn("relative my-4 rounded-md bg-muted", className)}>
      <div className="flex items-center justify-between rounded-t-md border-b bg-muted px-4 py-1.5">
        <span className="text-xs font-medium lowercase text-muted-foreground">
          {language}
        </span>
        <button
          type="button"
          onClick={copyToClipboard}
          className="flex h-6 w-6 items-center justify-center rounded hover:bg-muted-foreground/20"
          aria-label={isCopied ? "Copied" : "Copy code"}
        >
          {isCopied ? (
            <Check className="h-3.5 w-3.5 text-green-500" />
          ) : (
            <Copy className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-4">
        <code className={`language-${language}`}>{value}</code>
      </pre>
    </div>
  );
}
