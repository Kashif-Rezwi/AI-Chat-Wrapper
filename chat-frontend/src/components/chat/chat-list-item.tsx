'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoreHorizontal, Edit, Trash2, MessageSquare } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { cn } from '@/lib/utils';
import { getChatId } from '@/lib/utils/chat';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Chat } from '@/types/chat';
import { RenameDialog } from './rename-dialog';
import { DeleteDialog } from './delete-dialog';

interface ChatListItemProps {
  chat: Chat;
  isActive: boolean;
  onSelect: () => void;
  onRename: () => void;
  onDelete: () => void;
}

export function ChatListItem({
  chat,
  isActive,
  onSelect,
  onRename,
  onDelete,
}: ChatListItemProps) {
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const router = useRouter();

  const handleClick = () => {
    onSelect();
    const chatId = getChatId(chat);
    if (!chatId) {
      console.error('Chat ID is missing:', chat);
      return;
    }
    router.push(`/chat/${chatId}`);
  };

  const handleRename = () => {
    setShowRenameDialog(true);
    onRename();
  };

  const handleDelete = () => {
    setShowDeleteDialog(true);
    onDelete();
  };

  const truncateTitle = (title: string, maxLength: number = 30) => {
    return title.length > maxLength ? `${title.slice(0, maxLength)}...` : title;
  };

  const getRelativeTime = (date: Date) => {
    try {
      return formatDistanceToNow(new Date(date), { addSuffix: true });
    } catch {
      return 'Unknown time';
    }
  };

  return (
    <>
      <div
        className={cn(
          'group relative flex items-center gap-3 rounded-lg p-3 cursor-pointer transition-colors',
          'hover:bg-accent/50',
          isActive && 'bg-accent text-accent-foreground'
        )}
        onClick={handleClick}
      >
        {/* Chat Icon */}
        <div className={cn(
          'flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center',
          isActive ? 'bg-primary text-primary-foreground' : 'bg-muted'
        )}>
          <MessageSquare className="w-4 h-4" />
        </div>

        {/* Chat Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className={cn(
              'font-medium text-sm truncate',
              isActive ? 'text-accent-foreground' : 'text-foreground'
            )}>
              {truncateTitle(chat.title)}
            </h3>
            
            {/* Actions (shown on hover or active) */}
            <div className={cn(
              'flex items-center opacity-0 transition-opacity',
              'group-hover:opacity-100',
              isActive && 'opacity-100'
            )}>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-muted-foreground hover:text-foreground"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-40">
                  <DropdownMenuItem onClick={(e) => {
                    e.stopPropagation();
                    handleRename();
                  }}>
                    <Edit className="mr-2 h-4 w-4" />
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete();
                    }}
                    className="text-destructive focus:text-destructive"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          
          {/* Timestamp */}
          <p className={cn(
            'text-xs mt-1',
            isActive ? 'text-accent-foreground/70' : 'text-muted-foreground'
          )}>
            {getRelativeTime(chat.updatedAt)}
          </p>

          {/* Message preview */}
          {chat.messages.length > 0 && (
            <p className={cn(
              'text-xs mt-1 truncate',
              isActive ? 'text-accent-foreground/60' : 'text-muted-foreground/80'
            )}>
              {chat.messages[chat.messages.length - 1]?.content?.slice(0, 50)}...
            </p>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <RenameDialog
        chat={chat}
        open={showRenameDialog}
        onOpenChange={setShowRenameDialog}
      />
      <DeleteDialog
        chat={chat}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
      />
    </>
  );
}
