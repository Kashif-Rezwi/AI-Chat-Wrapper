'use client';

import { useParams } from 'next/navigation';
import { useChat } from '@/hooks/useChats';
import { EnhancedChatInterface } from '@/components/chat/enhanced-chat-interface';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { AlertCircle } from 'lucide-react';
import { getChatId } from '@/lib/utils/chat';

export default function ChatPage() {
  const params = useParams();
  const router = useRouter();
  const chatId = params.id as string;
  
  const { data: chat, isLoading, error } = useChat(chatId);

  if (isLoading) {
    return (
      <div className="flex flex-col h-full">
        {/* Header skeleton */}
        <div className="border-b p-4">
          <Skeleton className="h-6 w-48" />
        </div>
        
        {/* Messages skeleton */}
        <div className="flex-1 p-4 space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-20 w-full" />
            </div>
          ))}
        </div>
        
        {/* Input skeleton */}
        <div className="border-t p-4">
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="mt-2">
            {error instanceof Error ? error.message : 'Failed to load chat'}
          </AlertDescription>
        </Alert>
        <Button 
          onClick={() => router.push('/chat')} 
          className="mt-4"
          variant="outline"
        >
          Go back to chats
        </Button>
      </div>
    );
  }

  if (!chat) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8">
        <Alert className="max-w-md">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="mt-2">
            Chat not found
          </AlertDescription>
        </Alert>
        <Button 
          onClick={() => router.push('/chat')} 
          className="mt-4"
          variant="outline"
        >
          Go back to chats
        </Button>
      </div>
    );
  }

  // Handle both _id (MongoDB) and id (standard) formats
  const actualChatId = getChatId(chat);
  
  return (
    <EnhancedChatInterface 
      chatId={actualChatId}
      initialMessages={chat.messages}
      initialTitle={chat.title}
      systemPrompt={chat.systemPrompt}
    />
  );
}
