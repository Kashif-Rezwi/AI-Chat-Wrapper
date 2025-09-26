'use client';

import { Loader2, AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Chat } from '@/types/chat';
import { useDeleteChat } from '@/hooks/useChats';
import { getChatId } from '@/lib/utils/chat';

interface DeleteDialogProps {
  chat: Chat;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DeleteDialog({ chat, open, onOpenChange }: DeleteDialogProps) {
  const deleteChatMutation = useDeleteChat();

  const handleDelete = async () => {
    try {
      const chatId = getChatId(chat);
      if (!chatId) {
        console.error('Chat ID is missing for delete:', chat);
        return;
      }
      await deleteChatMutation.mutateAsync(chatId);
      onOpenChange(false);
    } catch (error) {
      // Error is handled by the mutation
      console.error('Failed to delete chat:', error);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-destructive" />
            Delete Chat
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to delete "{chat.title}"? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-destructive mt-0.5 flex-shrink-0" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-destructive">
                  Permanent deletion
                </p>
                <p className="text-xs text-destructive/80">
                  This chat and all its messages will be permanently deleted. 
                  You won't be able to recover this conversation.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={deleteChatMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={deleteChatMutation.isPending}
          >
            {deleteChatMutation.isPending && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Delete Chat
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
