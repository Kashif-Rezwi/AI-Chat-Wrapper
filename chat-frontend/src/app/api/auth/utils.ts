import { NextRequest, NextResponse } from 'next/server';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Common interface for auth proxy responses
 */
export interface AuthProxyOptions {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  request: NextRequest;
  requireAuth?: boolean;
  includeBody?: boolean;
}

/**
 * Helper to get auth token from request cookies
 */
export function getAuthToken(request: NextRequest): string | undefined {
  return request.cookies.get('auth-token')?.value;
}

/**
 * Helper to create auth headers for backend requests
 */
export function createAuthHeaders(request: NextRequest, requireAuth = false): HeadersInit {
  const authToken = getAuthToken(request);
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'Cookie': request.headers.get('Cookie') || '',
  };

  // Add Authorization header if token exists
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  // Forward existing Authorization header if present
  const existingAuth = request.headers.get('Authorization');
  if (existingAuth) {
    headers['Authorization'] = existingAuth;
  }

  return headers;
}

/**
 * Generic proxy function for auth endpoints
 */
export async function proxyAuthRequest({
  method,
  endpoint,
  request,
  requireAuth = false,
  includeBody = false,
}: AuthProxyOptions): Promise<NextResponse> {
  try {
    const authToken = getAuthToken(request);
    console.log(`[API] ${method} /api/auth/${endpoint}`, { hasToken: !!authToken });

    // Prepare request body if needed
    let body: string | undefined;
    if (includeBody && (method === 'POST' || method === 'PUT' || method === 'DELETE')) {
      try {
        const requestBody = await request.json();
        body = JSON.stringify(requestBody);
        console.log(`[API] Request body for ${endpoint}:`, { 
          hasEmail: !!(requestBody as any).email,
          hasPassword: !!(requestBody as any).password
        });
      } catch (e) {
        console.warn(`[API] Failed to parse request body for ${endpoint}`);
        body = JSON.stringify({});
      }
    }

    // Make request to backend
    const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
      method,
      headers: createAuthHeaders(request, requireAuth),
      body,
      credentials: 'include',
    });

    console.log(`[API] Response from ${endpoint}:`, { status: response.status });

    // Handle auth errors
    if (response.status === 401 || response.status === 403) {
      console.log(`[API] Auth error for ${endpoint}: Unauthorized`);
      return NextResponse.json(
        { 
          success: false, 
          error: 'Unauthorized access', 
          message: 'Authentication failed' 
        },
        { status: response.status }
      );
    }

    // Parse response data
    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
      console.log(`[API] Response data from ${endpoint}:`, { 
        success: data.success, 
        hasData: !!data.data,
        error: data.error
      });
    } else {
      data = { success: false, error: 'Invalid response format' };
      console.log(`[API] Invalid content type from ${endpoint}:`, { contentType });
    }

    // Create response
    const nextResponse = NextResponse.json(data, {
      status: response.status,
    });

    // Forward any cookies from backend
    const backendCookies = response.headers.getSetCookie();
    if (backendCookies.length > 0) {
      console.log(`[API] Forwarding cookies from ${endpoint}`);
      for (const cookie of backendCookies) {
        nextResponse.headers.append('Set-Cookie', cookie);
      }
    }

    return nextResponse;
  } catch (error) {
    console.error(`[API] Error in ${method} /api/auth/${endpoint}:`, error);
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
 * Helper to set auth token cookie after successful login/register
 */
export function setAuthTokenCookie(response: NextResponse, data: any, endpoint: string): void {
  if (!data?.success) return;

  // Try common token shapes to maximize compatibility
  const token = data?.data?.token || data?.token || data?.data?.accessToken || data?.accessToken;
  
  if (token) {
    console.log(`[API] Setting auth-token cookie for ${endpoint}`);
    response.cookies.set({
      name: 'auth-token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 14, // 14 days
    });
  } else {
    console.warn(`[API] No token found in response for ${endpoint}`);
  }
}

/**
 * Helper to clear auth token cookie on logout
 */
export function clearAuthTokenCookie(response: NextResponse): void {
  console.log(`[API] Clearing auth-token cookie`);
  response.cookies.set({
    name: 'auth-token',
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 0,
  });
}
