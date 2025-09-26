import { NextRequest, NextResponse } from 'next/server';
import { proxyAuthRequest, clearAuthTokenCookie } from '../utils';

/**
 * Handle user logout
 * 
 * @example
 * POST /api/auth/logout
 * 
 * @returns Success response and clears auth cookie
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  // Proxy request to backend
  const response = await proxyAuthRequest({
    method: 'POST',
    endpoint: 'logout',
    request,
    requireAuth: true,   // Logout requires existing auth
    includeBody: false,  // No body needed for logout
  });

  // Always clear the auth token cookie on logout (even if backend call fails)
  clearAuthTokenCookie(response);

  return response;
}
