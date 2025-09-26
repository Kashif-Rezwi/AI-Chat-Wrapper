import { NextRequest, NextResponse } from 'next/server';
import { proxyAuthRequest, setAuthTokenCookie } from '../utils';

/**
 * Handle user registration
 * 
 * @example
 * POST /api/auth/register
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
    endpoint: 'register',
    request,
    requireAuth: false, // Registration doesn't require existing auth
    includeBody: true,  // Include email/password in body
  });

  // If registration was successful, set the auth token cookie
  if (response.status === 200 || response.status === 201) {
    try {
      const responseData = await response.clone().json();
      setAuthTokenCookie(response, responseData, 'register');
    } catch (error) {
      console.warn('[API] Failed to parse register response for cookie setting:', error);
    }
  }

  return response;
}
