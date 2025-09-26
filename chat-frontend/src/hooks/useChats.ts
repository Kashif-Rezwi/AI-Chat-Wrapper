'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { Chat, CreateChatRequest, UpdateChatRequest } from '@/types/chat';
import {
  getChats,
  getChat,
  createChat,
  updateChat,
  deleteChat,
  getChatSystemPrompt,
  updateChatSystemPrompt,
} from '@/lib/api/chats';
import { useToast } from '@/hooks/use-toast';
import { getChatId } from '@/lib/utils/chat';

/**
 * Fetch all chats
 */
export function useChats() {
  return useQuery({
    queryKey: ['chats'],
    queryFn: getChats,
    staleTime: 30000, // 30 seconds
  });
}

/**
 * Fetch single chat
 */
export function useChat(chatId?: string) {
  return useQuery({
    queryKey: ['chat', chatId],
    queryFn: () => getChat(chatId!),
    enabled: !!chatId,
    staleTime: 60000, // 1 minute
  });
}

/**
 * Create new chat
 */
export function useCreateChat() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { toast } = useToast();

  return useMutation({
    mutationFn: (data: CreateChatRequest) => createChat(data),
    onSuccess: (newChat) => {
      console.log('[useCreateChat] Raw response from API:', newChat);
      console.log('[useCreateChat] newChat._id:', newChat._id);
      console.log('[useCreateChat] newChat.id:', (newChat as any).id);
      
      // Invalidate chats list
      queryClient.invalidateQueries({ queryKey: ['chats'] });
      
      // Navigate to new chat using robust ID extraction
      const chatId = getChatId(newChat);
      console.log('[useCreateChat] Extracted chatId:', chatId);
      
      if (chatId) {
        console.log('[useCreateChat] Navigating to new chat:', chatId);
        router.push(`/chat/${chatId}`);
      } else {
        console.error('[useCreateChat] Created chat has no ID:', newChat);
        console.error('[useCreateChat] Chat object keys:', Object.keys(newChat));
        
        // Try alternative ID extraction methods
        const possibleId = (newChat as any).id || newChat._id || (newChat as any).chatId || (newChat as any).chat_id;
        if (possibleId) {
          console.log('[useCreateChat] Found alternative ID:', possibleId);
          router.push(`/chat/${possibleId}`);
        }
      }
      
      // Always show success toast since the mutation succeeded
      toast({
        title: 'Chat created',
        description: 'New chat has been created successfully.',
      });
      
      return newChat;
    },
    onError: (error) => {
      toast({
        title: 'Failed to create chat',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: 'destructive',
      });
    },
  });
}

/**
 * Update chat title
 */
export function useUpdateChat() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateChatRequest }) =>
      updateChat(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['chat', id] });
      await queryClient.cancelQueries({ queryKey: ['chats'] });

      // Snapshot previous values
      const previousChat = queryClient.getQueryData<Chat>(['chat', id]);
      const previousChats = queryClient.getQueryData<Chat[]>(['chats']);

      // Optimistically update chat
      if (previousChat) {
        queryClient.setQueryData(['chat', id], {
          ...previousChat,
          ...data,
          updatedAt: new Date(),
        });
      }

      // Optimistically update chats list
      if (previousChats) {
        queryClient.setQueryData(
          ['chats'],
          previousChats.map((chat) =>
            chat._id === id
              ? { ...chat, ...data, updatedAt: new Date() }
              : chat
          )
        );
      }

      return { previousChat, previousChats };
    },
    onError: (error, variables, context) => {
      // Rollback optimistic updates
      if (context?.previousChat) {
        queryClient.setQueryData(['chat', variables.id], context.previousChat);
      }
      if (context?.previousChats) {
        queryClient.setQueryData(['chats'], context.previousChats);
      }

      toast({
        title: 'Failed to update chat',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: 'destructive',
      });
    },
    onSettled: (data, error, variables) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: ['chat', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['chats'] });
    },
    onSuccess: () => {
      toast({
        title: 'Chat updated',
        description: 'Chat has been updated successfully.',
      });
    },
  });
}

/**
 * Delete chat
 */
export function useDeleteChat() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { toast } = useToast();

  return useMutation({
    mutationFn: deleteChat,
    onMutate: async (chatId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['chats'] });

      // Snapshot previous value
      const previousChats = queryClient.getQueryData<Chat[]>(['chats']);

      // Optimistically remove chat
      if (previousChats) {
        queryClient.setQueryData(
          ['chats'],
          previousChats.filter((chat) => chat._id !== chatId)
        );
      }

      return { previousChats };
    },
    onError: (error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousChats) {
        queryClient.setQueryData(['chats'], context.previousChats);
      }

      toast({
        title: 'Failed to delete chat',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: 'destructive',
      });
    },
    onSuccess: (data, chatId) => {
      // Remove chat data from cache
      queryClient.removeQueries({ queryKey: ['chat', chatId] });
      queryClient.invalidateQueries({ queryKey: ['chats'] });

      // Navigate away if we're currently viewing the deleted chat
      const currentPath = window.location.pathname;
      if (currentPath.includes(`/chat/${chatId}`)) {
        router.push('/chat');
      }

      toast({
        title: 'Chat deleted',
        description: 'Chat has been deleted successfully.',
      });
    },
  });
}

/**
 * Get chat system prompt
 */
export function useChatSystemPrompt(chatId?: string) {
  return useQuery({
    queryKey: ['chat-system-prompt', chatId],
    queryFn: () => getChatSystemPrompt(chatId!),
    enabled: !!chatId,
    staleTime: 300000, // 5 minutes
  });
}

/**
 * Update chat system prompt
 */
export function useUpdateChatSystemPrompt() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, systemPrompt }: { id: string; systemPrompt: string }) =>
      updateChatSystemPrompt(id, systemPrompt),
    onSuccess: (data, variables) => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['chat-system-prompt', variables.id] });
      queryClient.invalidateQueries({ queryKey: ['chat', variables.id] });

      toast({
        title: 'System prompt updated',
        description: 'System prompt has been updated successfully.',
      });
    },
    onError: (error) => {
      toast({
        title: 'Failed to update system prompt',
        description: error instanceof Error ? error.message : 'Unknown error occurred',
        variant: 'destructive',
      });
    },
  });
}
