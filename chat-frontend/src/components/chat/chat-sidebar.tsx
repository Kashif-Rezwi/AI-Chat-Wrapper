'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useChats } from '@/hooks/useChats';
import { NewChatButton } from './new-chat-button';
import { ChatSearch } from './chat-search';
import { ChatGroups } from './chat-groups';
import { EmptyChatState } from './empty-chat-state';
import { Skeleton } from '@/components/ui/skeleton';

interface ChatSidebarProps {
  className?: string;
}

export function ChatSidebar({ className }: ChatSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const pathname = usePathname();
  
  const { data: chats, isLoading, error } = useChats();

  // Get current chat ID from URL
  const currentChatId = pathname.startsWith('/chat/') 
    ? pathname.split('/chat/')[1] 
    : null;

  // Filter chats based on search query
  const filteredChats = chats?.filter(chat =>
    chat.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.messages.some(msg => 
      msg.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
  ) || [];

  // Persist sidebar state
  useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    if (saved !== null) {
      setIsCollapsed(JSON.parse(saved));
    }
  }, []);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    localStorage.setItem('sidebar-collapsed', JSON.stringify(newState));
  };

  // Mobile responsive: collapse on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsCollapsed(true);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (isCollapsed) {
    return (
      <div className={cn('flex flex-col border-r bg-muted/50 w-12', className)}>
        <div className="flex items-center justify-center h-14 border-b">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            className="h-8 w-8"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col border-r bg-muted/50 w-80', className)}>
      {/* Header */}
      <div className="flex items-center justify-between h-14 px-4 border-b">
        <h2 className="font-semibold text-lg">Chats</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          className="h-8 w-8"
        >
          <PanelLeftClose className="h-4 w-4" />
        </Button>
      </div>

      {/* New Chat Button */}
      <div className="p-4">
        <NewChatButton />
      </div>

      <Separator />

      {/* Search */}
      <div className="p-4">
        <ChatSearch onSearch={setSearchQuery} />
      </div>

      {/* Chat List */}
      <ScrollArea className="flex-1">
        <div className="p-4">
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-4 w-20" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center text-muted-foreground py-8">
              <p>Failed to load chats</p>
              <p className="text-sm mt-1">Please try again later</p>
            </div>
          ) : filteredChats.length === 0 ? (
            searchQuery ? (
              <div className="text-center text-muted-foreground py-8">
                <p>No chats found</p>
                <p className="text-sm mt-1">Try a different search term</p>
              </div>
            ) : (
              <EmptyChatState />
            )
          ) : (
            <ChatGroups chats={filteredChats} currentChatId={currentChatId} />
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
