import { NextResponse } from 'next/server';

/**
 * Health check endpoint for connection monitoring
 */
export async function GET() {
  return NextResponse.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 });
}
