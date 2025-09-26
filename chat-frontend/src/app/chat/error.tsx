'use client';

import { Button } from '@/components/ui/button';
import { useEffect } from 'react';

export default function ChatError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-full flex-col items-center justify-center">
      <div className="space-y-6 text-center max-w-md mx-auto px-4">
        <h2 className="text-xl font-bold">Chat Error</h2>
        <p className="text-muted-foreground">{error.message || 'Failed to load chat'}</p>
        <Button onClick={() => reset()}>Try again</Button>
      </div>
    </div>
  );
}
