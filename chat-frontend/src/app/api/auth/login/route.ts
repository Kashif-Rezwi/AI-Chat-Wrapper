import { NextRequest, NextResponse } from 'next/server';
import { proxyAuthRequest, setAuthTokenCookie } from '../utils';

/**
 * Handle user login
 * 
 * @example
 * POST /api/auth/login
 * {
 *   "email": "user@example.com", 
 *   "password": "password123"
 * }
 * 
 * @returns User data and sets auth cookie
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  // Proxy request to backend
  const response = await proxyAuthRequest({
    method: 'POST',
    endpoint: 'login',
    request,
    requireAuth: false, // Login doesn't require existing auth
    includeBody: true,  // Include email/password in body
  });

  // If login was successful, set the auth token cookie
  if (response.status === 200) {
    try {
      const responseData = await response.clone().json();
      setAuthTokenCookie(response, responseData, 'login');
    } catch (error) {
      console.warn('[API] Failed to parse login response for cookie setting:', error);
    }
  }

  return response;
}
