'use client';

import { useMemo } from 'react';
import { isToday, isYesterday, isWithinInterval, subDays, subWeeks } from 'date-fns';
import { Chat, ChatGroup } from '@/types/chat';
import { ChatListItem } from './chat-list-item';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface ChatGroupsProps {
  chats: Chat[];
  currentChatId?: string | null;
}

export function ChatGroups({ chats, currentChatId }: ChatGroupsProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    today: true,
    yesterday: true,
    'previous-7-days': true,
    'previous-30-days': false,
    older: false,
  });

  const toggleGroup = (groupKey: string) => {
    setExpandedGroups(prev => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  };

  const groupedChats = useMemo(() => {
    const now = new Date();
    const yesterday = subDays(now, 1);
    const sevenDaysAgo = subDays(now, 7);
    const thirtyDaysAgo = subDays(now, 30);

    const groups: ChatGroup[] = [
      { label: 'Today', chats: [] },
      { label: 'Yesterday', chats: [] },
      { label: 'Previous 7 days', chats: [] },
      { label: 'Previous 30 days', chats: [] },
      { label: 'Older', chats: [] },
    ];

    // Sort chats by updatedAt (newest first)
    const sortedChats = [...chats].sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );

    sortedChats.forEach(chat => {
      const chatDate = new Date(chat.updatedAt);

      if (isToday(chatDate)) {
        groups[0].chats.push(chat);
      } else if (isYesterday(chatDate)) {
        groups[1].chats.push(chat);
      } else if (isWithinInterval(chatDate, { start: sevenDaysAgo, end: yesterday })) {
        groups[2].chats.push(chat);
      } else if (isWithinInterval(chatDate, { start: thirtyDaysAgo, end: sevenDaysAgo })) {
        groups[3].chats.push(chat);
      } else {
        groups[4].chats.push(chat);
      }
    });

    // Filter out empty groups
    return groups.filter(group => group.chats.length > 0);
  }, [chats]);

  const getGroupKey = (label: string): string => {
    return label.toLowerCase().replace(/\s+/g, '-');
  };

  if (groupedChats.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {groupedChats.map((group) => {
        const groupKey = getGroupKey(group.label);
        const isExpanded = expandedGroups[groupKey] ?? true;

        return (
          <Collapsible
            key={group.label}
            open={isExpanded}
            onOpenChange={() => toggleGroup(groupKey)}
          >
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className="w-full justify-start px-0 py-2 h-auto font-medium text-sm text-muted-foreground hover:text-foreground"
              >
                {isExpanded ? (
                  <ChevronDown className="mr-2 h-4 w-4" />
                ) : (
                  <ChevronRight className="mr-2 h-4 w-4" />
                )}
                {group.label}
                <span className="ml-auto text-xs bg-muted px-2 py-1 rounded-full">
                  {group.chats.length}
                </span>
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="space-y-1 mt-2">
              {group.chats.map((chat) => (
                <ChatListItem
                  key={chat._id}
                  chat={chat}
                  isActive={currentChatId === chat._id}
                  onSelect={() => {}}
                  onRename={() => {}}
                  onDelete={() => {}}
                />
              ))}
            </CollapsibleContent>
          </Collapsible>
        );
      })}
    </div>
  );
}
