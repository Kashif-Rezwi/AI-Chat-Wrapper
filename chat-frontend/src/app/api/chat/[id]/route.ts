import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * GET /api/chat/[id] - Fetch specific chat
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chatId = params.id;
    const authToken = request.cookies.get('auth-token')?.value;
    console.log('[API] GET /api/chat/[id]', { chatId, hasToken: !!authToken });

    if (!authToken) {
      console.log('[API] Get chat request rejected - No auth token');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authentication required' 
        },
        { status: 401 }
      );
    }

    console.log(`[API] Requesting backend URL: ${API_URL}/api/chat/${chatId}`);
    
    // Forward the request to our backend
    const backendResponse = await fetch(`${API_URL}/api/chat/${chatId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
    });
    
    console.log('[API] Backend response status for get chat:', backendResponse.status);
    
    if (!backendResponse.ok) {
      console.error(`[API] Backend error for chat ${chatId}:`, {
        status: backendResponse.status,
        statusText: backendResponse.statusText,
        url: `${API_URL}/api/chat/${chatId}`
      });
      
      // Only create fallback for mock chats, not real ones
      if (backendResponse.status === 404 && chatId.startsWith('mock-')) {
        console.warn(`[API] Mock chat ${chatId} not found in backend, returning fallback`);
        const fallbackChat = {
          _id: chatId,
          id: chatId, // Include both formats
          userId: 'current-user',
          title: 'New Chat',
          messages: [],
          systemPrompt: undefined,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        return NextResponse.json(fallbackChat);
      }

      let errorInfo = 'Unknown error';
      try {
        const errorData = await backendResponse.json();
        errorInfo = errorData.error || errorData.message || `Backend error: ${backendResponse.status}`;
        console.error('[API] Backend error details:', errorInfo);
      } catch (e) {
        errorInfo = `Error fetching chat: ${backendResponse.statusText}`;
        console.error('[API] Error parsing error response:', e);
      }
      
      return NextResponse.json(
        { 
          success: false, 
          error: errorInfo 
        },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    console.log('[API] Chat fetched successfully:', { 
      requestedId: chatId, 
      returnedId: data._id || data.id,
      title: data.title,
      messageCount: data.messages?.length || 0,
      hasSystemPrompt: !!data.systemPrompt,
      sampleMessage: data.messages?.[0]?.content?.substring(0, 50) + '...' || 'No messages'
    });
    
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('[API] Error fetching chat:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/chat/[id] - Update chat (title, system prompt, etc.)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chatId = params.id;
    const authToken = request.cookies.get('auth-token')?.value;
    console.log('[API] PUT /api/chat/[id]', { chatId, hasToken: !!authToken });

    if (!authToken) {
      console.log('[API] Update chat request rejected - No auth token');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authentication required' 
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log('[API] Updating chat with data:', { 
      hasTitle: !!body.title,
      hasSystemPrompt: !!body.systemPrompt 
    });
    
    // Forward the request to our backend
    const backendResponse = await fetch(`${API_URL}/api/chat/${chatId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify(body),
    });
    
    console.log('[API] Backend response status for update chat:', backendResponse.status);
    
    if (!backendResponse.ok) {
      let errorInfo = 'Unknown error';
      try {
        const errorData = await backendResponse.json();
        errorInfo = errorData.error || errorData.message || `Backend error: ${backendResponse.status}`;
        console.error('[API] Backend error details:', errorInfo);
      } catch (e) {
        errorInfo = `Error updating chat: ${backendResponse.statusText}`;
        console.error('[API] Error parsing error response:', e);
      }
      
      return NextResponse.json(
        { 
          success: false, 
          error: errorInfo 
        },
        { status: backendResponse.status }
      );
    }

    const data = await backendResponse.json();
    console.log('[API] Chat updated successfully:', { id: data._id });
    
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('[API] Error updating chat:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/chat/[id] - Delete chat
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chatId = params.id;
    const authToken = request.cookies.get('auth-token')?.value;
    console.log('[API] DELETE /api/chat/[id]', { chatId, hasToken: !!authToken });

    if (!authToken) {
      console.log('[API] Delete chat request rejected - No auth token');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authentication required' 
        },
        { status: 401 }
      );
    }
    
    // Forward the request to our backend
    const backendResponse = await fetch(`${API_URL}/api/chat/${chatId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
    });
    
    console.log('[API] Backend response status for delete chat:', backendResponse.status);
    
    if (!backendResponse.ok) {
      let errorInfo = 'Unknown error';
      try {
        const errorData = await backendResponse.json();
        errorInfo = errorData.error || errorData.message || `Backend error: ${backendResponse.status}`;
        console.error('[API] Backend error details:', errorInfo);
      } catch (e) {
        errorInfo = `Error deleting chat: ${backendResponse.statusText}`;
        console.error('[API] Error parsing error response:', e);
      }
      
      return NextResponse.json(
        { 
          success: false, 
          error: errorInfo 
        },
        { status: backendResponse.status }
      );
    }

    console.log('[API] Chat deleted successfully:', { id: chatId });
    
    return NextResponse.json({ success: true });
    
  } catch (error) {
    console.error('[API] Error deleting chat:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
