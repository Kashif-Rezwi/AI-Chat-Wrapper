import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Paths that require authentication
const PROTECTED_PATHS = ['/chat', '/settings', '/profile'];

// Paths that should redirect to /chat if user is already authenticated
const AUTH_PATHS = ['/login', '/register'];

export function middleware(request: NextRequest) {
  // Check if user has auth token cookie
  const authToken = request.cookies.get('auth-token')?.value;
  const { pathname } = request.nextUrl;

  // Skip middleware for API routes
  if (pathname.startsWith('/api/')) {
    return NextResponse.next();
  }


  // Check if the path is in the protected paths list
  const isProtectedPath = PROTECTED_PATHS.some((path) => pathname.startsWith(path));
  
  // Check if the path is in the auth paths list
  const isAuthPath = AUTH_PATHS.some((path) => pathname.startsWith(path));

  // If accessing protected path and not authenticated, redirect to login
  if (isProtectedPath && !authToken) {
    const url = new URL('/login', request.url);
    url.searchParams.set('returnUrl', encodeURIComponent(pathname));
    return NextResponse.redirect(url);
  }

  // Always allow access to auth pages to avoid redirect loops with stale cookies

  // For all other paths, continue
  return NextResponse.next();
}

// Configure which paths the middleware should run on
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (e.g. robots.txt)
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
};