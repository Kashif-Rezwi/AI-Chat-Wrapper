'use client';

import { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateChat } from './useChats';

interface UseChatNavigationOptions {
  onToggleSidebar?: () => void;
  onSearch?: () => void;
  disabled?: boolean;
}

export function useChatNavigation({
  onToggleSidebar,
  onSearch,
  disabled = false,
}: UseChatNavigationOptions = {}) {
  const router = useRouter();
  const createChatMutation = useCreateChat();

  const handleNewChat = useCallback(() => {
    createChatMutation.mutate({ title: 'New Chat' });
  }, [createChatMutation]);

  useEffect(() => {
    if (disabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const isInputFocused = document.activeElement?.tagName === 'INPUT' ||
                           document.activeElement?.tagName === 'TEXTAREA' ||
                           (document.activeElement as HTMLElement)?.contentEditable === 'true';

      // Don't handle shortcuts when typing in inputs (except for specific combinations)
      if (isInputFocused && !event.metaKey && !event.ctrlKey) {
        return;
      }

      const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
      const cmdOrCtrl = isMac ? event.metaKey : event.ctrlKey;

      if (cmdOrCtrl) {
        switch (event.key.toLowerCase()) {
          case 'k':
            // Cmd/Ctrl + K: New chat
            event.preventDefault();
            handleNewChat();
            break;
          
          case 'b':
            // Cmd/Ctrl + B: Toggle sidebar
            event.preventDefault();
            onToggleSidebar?.();
            break;
          
          case '/':
            // Cmd/Ctrl + /: Search
            event.preventDefault();
            onSearch?.();
            break;
        }
      }

      // Escape: Clear focus from inputs
      if (event.key === 'Escape' && isInputFocused) {
        (document.activeElement as HTMLElement)?.blur();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [disabled, handleNewChat, onToggleSidebar, onSearch]);

  return {
    createNewChat: handleNewChat,
  };
}
