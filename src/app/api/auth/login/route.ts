import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { prisma } from '@/lib/prisma';
import { loginRateLimiter } from '@/lib/rate-limit';

/**
 * Magic Link Login Endpoint
 * 
 * Uses Supabase Auth to send magic links to registered users.
 * Users must exist in our database (whitelist approach).
 */
export async function POST(request: NextRequest) {
  try {
    // Get IP address for rate limiting
    const identifier = request.headers.get('x-forwarded-for') || 
                      request.headers.get('x-real-ip') || 
                      'unknown';
    
    // Check rate limit
    const { allowed, resetTime } = loginRateLimiter.check(identifier, 'login');
    
    if (!allowed) {
      const resetDate = new Date(resetTime);
      return NextResponse.json(
        { 
          error: 'Too many login attempts. Please try again later.',
          resetAt: resetDate.toISOString()
        },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Limit': '5',
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': resetDate.toUTCString()
          }
        }
      );
    }
    const { email } = await request.json();

    // Validate email
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Please provide a valid email address' },
        { status: 400 }
      );
    }

    // Check if user exists in our database
    const user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      select: { id: true, email: true }
    });

    if (!user) {
      // Don't reveal whether email exists for security
      return NextResponse.json({
        message: 'If your email is registered, you will receive a 6-digit verification code shortly.'
      });
    }

    // Create a standard Supabase client for sending the magic link
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
    
    // Ensure user exists in Supabase Auth (do this BEFORE sending magic link)
    const { createAdminSupabaseClient } = await import('@/lib/supabase');
    const adminSupabase = createAdminSupabaseClient();
    
    const { data: { users } } = await adminSupabase.auth.admin.listUsers();
    const supabaseUser = users.find(u => u.email === email.toLowerCase());
    
    if (!supabaseUser) {
      await adminSupabase.auth.admin.createUser({
        email: email.toLowerCase(),
        email_confirm: true,
        user_metadata: { id: user.id }
      });
    }

    // Send OTP code
    const { error } = await supabase.auth.signInWithOtp({
      email: email.toLowerCase(),
      options: {
        shouldCreateUser: false
      }
    });

    if (error) {
      return NextResponse.json(
        { error: 'Failed to send verification code. Please try again.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      message: 'If your email is registered, you will receive a 6-digit verification code shortly.',
      email: email.toLowerCase() // Send back email for verification step
    });

  } catch {
    return NextResponse.json(
      { error: 'Failed to process login request' },
      { status: 500 }
    );
  }
}