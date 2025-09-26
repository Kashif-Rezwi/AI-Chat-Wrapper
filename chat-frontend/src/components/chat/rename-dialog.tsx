'use client';

import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Chat } from '@/types/chat';
import { useUpdateChat } from '@/hooks/useChats';
import { getChatId } from '@/lib/utils/chat';

interface RenameDialogProps {
  chat: Chat;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RenameDialog({ chat, open, onOpenChange }: RenameDialogProps) {
  const [title, setTitle] = useState(chat.title);
  const updateChatMutation = useUpdateChat();

  // Reset title when dialog opens
  useEffect(() => {
    if (open) {
      setTitle(chat.title);
    }
  }, [open, chat.title]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    if (trimmedTitle === chat.title) {
      onOpenChange(false);
      return;
    }

    try {
      const chatId = getChatId(chat);
      if (!chatId) {
        console.error('Chat ID is missing for rename:', chat);
        return;
      }
      await updateChatMutation.mutateAsync({
        id: chatId,
        data: { title: trimmedTitle },
      });
      onOpenChange(false);
    } catch (error) {
      // Error is handled by the mutation
      console.error('Failed to rename chat:', error);
    }
  };

  const handleCancel = () => {
    setTitle(chat.title); // Reset to original title
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Rename Chat</DialogTitle>
          <DialogDescription>
            Change the title of your chat conversation.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter chat title..."
                maxLength={100}
                autoFocus
                onFocus={(e) => e.target.select()}
                disabled={updateChatMutation.isPending}
              />
              <div className="text-xs text-muted-foreground text-right">
                {title.length}/100
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={updateChatMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                !title.trim() || 
                title.trim() === chat.title || 
                updateChatMutation.isPending
              }
            >
              {updateChatMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
