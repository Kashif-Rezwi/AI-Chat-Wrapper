'use client';

import { useEffect, useCallback } from 'react';

interface KeyboardShortcutsOptions {
  onSend?: () => void;
  onClear?: () => void;
  onNewChat?: () => void;
  onEditLastMessage?: () => void;
  onCancel?: () => void;
  disabled?: boolean;
}

/**
 * Hook for handling keyboard shortcuts in chat interface
 */
export function useKeyboardShortcuts({
  onSend,
  onClear,
  onNewChat,
  onEditLastMessage,
  onCancel,
  disabled = false,
}: KeyboardShortcutsOptions) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (disabled) return;

      const isMac = navigator.userAgent.includes('Mac');
      const modKey = isMac ? event.metaKey : event.ctrlKey;

      // Cmd/Ctrl + Enter to send
      if (modKey && event.key === 'Enter' && onSend) {
        event.preventDefault();
        onSend();
      }

      // Escape to cancel or clear
      if (event.key === 'Escape') {
        event.preventDefault();
        if (onCancel) {
          onCancel();
        } else if (onClear) {
          onClear();
        }
      }

      // Cmd/Ctrl + K to start new chat
      if (modKey && event.key === 'k' && onNewChat) {
        event.preventDefault();
        onNewChat();
      }

      // Up arrow to edit last message (when input is empty)
      if (
        event.key === 'ArrowUp' &&
        onEditLastMessage &&
        // Check if the active element is a textarea or input
        (document.activeElement instanceof HTMLTextAreaElement ||
        document.activeElement instanceof HTMLInputElement)
      ) {
        // Only trigger if the cursor is at the start of the input
        if (
          document.activeElement.selectionStart === 0 &&
          document.activeElement.selectionEnd === 0
        ) {
          event.preventDefault();
          onEditLastMessage();
        }
      }
    },
    [disabled, onSend, onClear, onNewChat, onEditLastMessage, onCancel]
  );

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);
}
