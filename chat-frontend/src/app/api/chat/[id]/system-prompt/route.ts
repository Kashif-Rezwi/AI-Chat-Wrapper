import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * GET /api/chat/[id]/system-prompt - Get system prompt for chat
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chatId = params.id;
    const authToken = request.cookies.get('auth-token')?.value;
    console.log('[API] GET /api/chat/[id]/system-prompt', { chatId, hasToken: !!authToken });

    if (!authToken) {
      console.log('[API] Get system prompt request rejected - No auth token');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authentication required' 
        },
        { status: 401 }
      );
    }

    // Forward the request to our backend
    const backendResponse = await fetch(`${API_URL}/api/chat/${chatId}/system-prompt`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
    });
    
    console.log('[API] Backend response status for get system prompt:', backendResponse.status);
    
    if (!backendResponse.ok) {
      let errorInfo = 'Unknown error';
      try {
        const errorData = await backendResponse.json();
        errorInfo = errorData.error || errorData.message || `Backend error: ${backendResponse.status}`;
        console.error('[API] Backend error details:', errorInfo);
      } catch (e) {
        errorInfo = `Error fetching system prompt: ${backendResponse.statusText}`;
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
    console.log('[API] System prompt fetched successfully');
    
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('[API] Error fetching system prompt:', error);
    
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
 * PUT /api/chat/[id]/system-prompt - Update system prompt for chat
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chatId = params.id;
    const authToken = request.cookies.get('auth-token')?.value;
    console.log('[API] PUT /api/chat/[id]/system-prompt', { chatId, hasToken: !!authToken });

    if (!authToken) {
      console.log('[API] Update system prompt request rejected - No auth token');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authentication required' 
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log('[API] Updating system prompt with data:', { 
      hasSystemPrompt: !!body.systemPrompt 
    });
    
    // Forward the request to our backend
    const backendResponse = await fetch(`${API_URL}/api/chat/${chatId}/system-prompt`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify(body),
    });
    
    console.log('[API] Backend response status for update system prompt:', backendResponse.status);
    
    if (!backendResponse.ok) {
      let errorInfo = 'Unknown error';
      try {
        const errorData = await backendResponse.json();
        errorInfo = errorData.error || errorData.message || `Backend error: ${backendResponse.status}`;
        console.error('[API] Backend error details:', errorInfo);
      } catch (e) {
        errorInfo = `Error updating system prompt: ${backendResponse.statusText}`;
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
    console.log('[API] System prompt updated successfully');
    
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('[API] Error updating system prompt:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
