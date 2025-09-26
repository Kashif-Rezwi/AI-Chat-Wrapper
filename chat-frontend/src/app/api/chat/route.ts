import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * GET /api/chat - Fetch user's chat list
 */
export async function GET(request: NextRequest) {
  try {
    // Get auth token from cookies
    const authToken = request.cookies.get('auth-token')?.value;
    console.log('[API] GET /api/chat', { hasToken: !!authToken });

    if (!authToken) {
      console.log('[API] Chat list request rejected - No auth token');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authentication required' 
        },
        { status: 401 }
      );
    }

    // Forward the request to our backend
    const backendResponse = await fetch(`${API_URL}/api/chat`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
    });
    
    console.log('[API] Backend response status for chat list:', backendResponse.status);
    
    if (!backendResponse.ok) {
      let errorInfo = 'Unknown error';
      try {
        const errorData = await backendResponse.json();
        errorInfo = errorData.error || errorData.message || `Backend error: ${backendResponse.status}`;
        console.error('[API] Backend error details:', errorInfo);
      } catch (e) {
        errorInfo = `Error fetching chat list: ${backendResponse.statusText}`;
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
    const chats = data?.chats || data || [];
    console.log('[API] Chat list fetched successfully, count:', chats.length);
    
    if (chats.length > 0) {
      console.log('[API] Sample chat from list:', {
        id: chats[0]._id || chats[0].id,
        title: chats[0].title,
        messageCount: chats[0].messages?.length || 0,
        lastMessage: chats[0].messages?.[chats[0].messages?.length - 1]?.content?.substring(0, 50) + '...' || 'No messages'
      });
    }
    
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('[API] Error fetching chat list:', error);
    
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
 * POST /api/chat - Stream chat completion (existing functionality)
 */
export async function POST(request: NextRequest) {
  try {
    // Get auth token from cookies
    const authToken = request.cookies.get('auth-token')?.value;
    console.log('[API] POST /api/chat', { hasToken: !!authToken });

    if (!authToken) {
      console.log('[API] Chat request rejected - No auth token');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authentication required' 
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    
    console.log('[API] Forwarding request to backend:', { 
      url: `${API_URL}/api/chat`,
      messageCount: body?.messages?.length || 0,
      hasToken: !!authToken
    });
    
    // Forward the request to our backend with authentication
    const backendResponse = await fetch(`${API_URL}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify(body),
    });
    
    console.log('[API] Backend response status:', backendResponse.status);
    
    // Handle non-200 responses
    if (!backendResponse.ok) {
      let errorInfo = 'Unknown error';
      try {
        const errorData = await backendResponse.json();
        errorInfo = errorData.error || errorData.message || `Backend error: ${backendResponse.status}`;
        console.error('[API] Backend error details:', errorInfo);
      } catch (e) {
        errorInfo = `Error communicating with chat service: ${backendResponse.statusText}`;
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

    console.log('[API] Successfully connected to backend, streaming response');
    
    // Make sure we have a body to stream
    if (!backendResponse.body) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Backend response body is null' 
        },
        { status: 500 }
      );
    }
    
    // Directly pipe the backend streaming response to the client
    return new NextResponse(backendResponse.body, {
      status: 200,
      headers: {
        'Content-Type': 'text/plain',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      }
    });
    
  } catch (error) {
    console.error('[API] Error in chat proxy:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}