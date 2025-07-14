import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { prisma } from '@/lib/prisma';

/**
 * OTP Verification Endpoint
 * 
 * Verifies the 6-digit OTP code sent to user's email
 * and creates the authenticated session.
 */
export async function POST(request: NextRequest) {
  try {
    const { email, token } = await request.json();

    // Validate input
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      );
    }

    if (!token || typeof token !== 'string' || token.length !== 6) {
      return NextResponse.json(
        { error: 'Valid 6-digit verification code is required' },
        { status: 400 }
      );
    }

    // Check if user exists in our database
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true, email: true, name: true, role: true }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid verification code' },
        { status: 400 }
      );
    }

    // Create a standard Supabase client for verification
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Verify the OTP
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.toLowerCase(),
      token: token,
      type: 'email'
    });

    if (error) {
      return NextResponse.json(
        { error: 'Invalid or expired verification code' },
        { status: 400 }
      );
    }

    if (!data.user) {
      return NextResponse.json(
        { error: 'Verification failed' },
        { status: 400 }
      );
    }

    // Create response with session cookies
    const response = NextResponse.json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });

    // Set auth cookies using Supabase SSR
    const { createServerSupabaseClient } = await import('@/lib/supabase');
    const serverSupabase = await createServerSupabaseClient();
    
    if (data.session) {
      // Set the session manually
      await serverSupabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
      });
    }

    return response;

  } catch (error) {
    console.error('OTP verification error:', error);
    return NextResponse.json(
      { error: 'Failed to verify code' },
      { status: 500 }
    );
  }
}