import { Chat, CreateChatRequest, UpdateChatRequest, ChatListResponse } from '@/types/chat';
import { createApiUrl } from './client';

/**
 * Get all user chats
 */
export async function getChats(): Promise<Chat[]> {
  const response = await fetch(createApiUrl('/chat'), {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    // If backend doesn't implement this endpoint yet, return empty array for development
    if (response.status === 404 || response.status === 501) {
      console.warn('[API] Chat management endpoints not implemented in backend, returning empty array');
      return [];
    }
    throw new Error(`Failed to fetch chats: ${response.statusText}`);
  }

  const data = await response.json();
  
  // Handle different response formats
  if (Array.isArray(data)) {
    return data;
  } else if (data.chats && Array.isArray(data.chats)) {
    return data.chats;
  } else if (data.data && Array.isArray(data.data)) {
    return data.data;
  }
  
  // Return empty array if no chats found
  return [];
}

/**
 * Get specific chat by ID
 */
export async function getChat(id: string): Promise<Chat> {
  console.log(`[API Client] Fetching chat: ${id}`);
  
  // FIRST: Try to find the chat in the chat list (this always works)
  console.log(`[API Client] First trying to find chat ${id} in chat list...`);
  try {
    const allChats = await getChats();
    console.log(`[API Client] Got ${allChats.length} chats from list`);
    
    const foundChat = allChats.find(chat => {
      const chatId = chat._id || (chat as any).id;
      console.log(`[API Client] Comparing ${chatId} with ${id}`);
      return chatId === id;
    });
    
    if (foundChat) {
      console.log(`[API Client] SUCCESS: Found chat ${id} in chat list with ${foundChat.messages?.length || 0} messages`);
      return foundChat;
    } else {
      console.warn(`[API Client] Chat ${id} not found in list of ${allChats.length} chats`);
    }
  } catch (listError) {
    console.error('[API Client] Failed to get chat list:', listError);
  }
  
  // SECOND: If not found in list, try individual API
  console.log(`[API Client] Trying individual chat API for ${id}...`);
  try {
    const response = await fetch(createApiUrl(`/chat/${id}`), {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    console.log(`[API Client] Individual API response status for chat ${id}:`, response.status);

    if (response.ok) {
      const chatData = await response.json();
      console.log(`[API Client] SUCCESS: Individual API returned chat ${id} with ${chatData.messages?.length || 0} messages`);
      return chatData;
    }
  } catch (apiError) {
    console.error(`[API Client] Individual API failed for chat ${id}:`, apiError);
  }
  
  // THIRD: Create fallback only for mock chats
  if (id.startsWith('mock-')) {
    console.warn(`[API Client] Creating fallback for mock chat ${id}`);
    return {
      _id: id,
      userId: 'current-user',
      title: 'New Chat',
      messages: [],
      systemPrompt: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }
  
  // FOURTH: If all fails for real chats, throw error
  console.error(`[API Client] All methods failed for chat ${id}`);
  throw new Error(`Failed to fetch chat: ${id}`);
}

/**
 * Create new chat
 */
export async function createChat(data: CreateChatRequest): Promise<Chat> {
  const response = await fetch(createApiUrl('/chat/new'), {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    // If backend doesn't implement this endpoint yet, create a mock chat for development
    if (response.status === 404 || response.status === 501) {
      console.warn('[API] Create chat endpoint not implemented in backend, creating mock chat');
      const mockChat: Chat = {
        _id: `mock-${Date.now()}`,
        userId: 'current-user',
        title: data.title || 'New Chat',
        messages: [],
        systemPrompt: data.systemPrompt,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      return mockChat;
    }
    throw new Error(`Failed to create chat: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Update chat (title, system prompt, etc.)
 */
export async function updateChat(id: string, data: UpdateChatRequest): Promise<Chat> {
  const response = await fetch(createApiUrl(`/chat/${id}`), {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`Failed to update chat: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Delete chat
 */
export async function deleteChat(id: string): Promise<void> {
  const response = await fetch(createApiUrl(`/chat/${id}`), {
    method: 'DELETE',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to delete chat: ${response.statusText}`);
  }
}

/**
 * Get system prompt for chat
 */
export async function getChatSystemPrompt(id: string): Promise<string> {
  const response = await fetch(createApiUrl(`/chat/${id}/system-prompt`), {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch system prompt: ${response.statusText}`);
  }

  const data = await response.json();
  return data.systemPrompt || '';
}

/**
 * Update system prompt for chat
 */
export async function updateChatSystemPrompt(id: string, systemPrompt: string): Promise<void> {
  const response = await fetch(createApiUrl(`/chat/${id}/system-prompt`), {
    method: 'PUT',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ systemPrompt }),
  });

  if (!response.ok) {
    throw new Error(`Failed to update system prompt: ${response.statusText}`);
  }
}
