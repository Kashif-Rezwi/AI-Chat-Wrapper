import { NextRequest, NextResponse } from 'next/server';
import { proxyAuthRequest } from '../utils';

/**
 * Get current user profile
 * 
 * @example  
 * GET /api/auth/profile
 * 
 * @returns Current user data
 */
export async function GET(request: NextRequest): Promise<NextResponse> {
  // Proxy request to backend
  return proxyAuthRequest({
    method: 'GET',
    endpoint: 'profile',
    request,
    requireAuth: true,   // Profile requires authentication
    includeBody: false,  // GET request doesn't need body
  });
}
