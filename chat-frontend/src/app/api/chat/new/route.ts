import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * POST /api/chat/new - Create a new chat
 */
export async function POST(request: NextRequest) {
  try {
    // Get auth token from cookies
    const authToken = request.cookies.get('auth-token')?.value;
    console.log('[API] POST /api/chat/new', { hasToken: !!authToken });

    if (!authToken) {
      console.log('[API] Create chat request rejected - No auth token');
      return NextResponse.json(
        { 
          success: false, 
          error: 'Authentication required' 
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    console.log('[API] Creating new chat with data:', { 
      hasTitle: !!body.title,
      hasSystemPrompt: !!body.systemPrompt 
    });
    
    // Forward the request to our backend with authentication
    const backendResponse = await fetch(`${API_URL}/api/chat/new`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify(body),
    });
    
    console.log('[API] Backend response status for new chat:', backendResponse.status);
    
    if (!backendResponse.ok) {
      let errorInfo = 'Unknown error';
      try {
        const errorData = await backendResponse.json();
        errorInfo = errorData.error || errorData.message || `Backend error: ${backendResponse.status}`;
        console.error('[API] Backend error details:', errorInfo);
      } catch (e) {
        errorInfo = `Error creating new chat: ${backendResponse.statusText}`;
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
    console.log('[API] New chat created successfully:', { id: data._id });
    
    return NextResponse.json(data);
    
  } catch (error) {
    console.error('[API] Error creating new chat:', error);
    
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Internal server error' 
      },
      { status: 500 }
    );
  }
}
