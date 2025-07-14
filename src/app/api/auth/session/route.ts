import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';

/**
 * Session Check Endpoint
 * 
 * Returns the current user's session information from Supabase Auth.
 */
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser(request);
    return NextResponse.json({ user });
  } catch (error) {
    // Log error for monitoring but don't expose details to client
    console.error('[Session Check Error]:', error);
    return NextResponse.json({ user: null });
  }
}