import { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { prisma } from '@/lib/prisma';

export interface AuthUser {
  id: string; // Database user ID
  supabaseId: string; // Supabase user ID (for RLS policies)
  email: string;
  name: string | null;
  role: string;
}

/**
 * Get the authenticated user from the request
 * Returns null if not authenticated
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getAuthUser(_request: NextRequest): Promise<AuthUser | null> {
  try {
    const supabase = await createServerSupabaseClient();
    
    // Get the Supabase session
    const { data: { user } } = await supabase.auth.getUser();
    
    console.log('Supabase user:', user ? { id: user.id, email: user.email } : null);
    
    if (!user) {
      console.log('No Supabase user found');
      return null;
    }
    
    // Get user data from our database using email (not Supabase ID)
    const dbUser = await prisma.user.findUnique({
      where: { email: user.email! },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      }
    });
    
    console.log('Database user:', dbUser);
    
    // If user doesn't exist in our DB, they're not authorized
    if (!dbUser) {
      console.log('User not found in database');
      return null;
    }
    
    const authUser: AuthUser = {
      id: dbUser.id,
      supabaseId: user.id, // This is the Supabase user ID needed for RLS
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role,
    };
    
    console.log('Authenticated user:', authUser);
    return authUser;
  } catch (error) {
    console.error('Auth error:', error);
    return null;
  }
}

/**
 * Require authentication for a route
 * Throws an error response if not authenticated
 */
export async function requireAuth(request: NextRequest): Promise<AuthUser> {
  const user = await getAuthUser(request);
  
  if (!user) {
    throw new Response('Unauthorized', { status: 401 });
  }
  
  return user;
}

/**
 * Require admin role for a route
 * Throws an error response if not admin
 */
export async function requireAdmin(request: NextRequest): Promise<AuthUser> {
  const user = await requireAuth(request);
  
  if (user.role !== 'admin') {
    throw new Response('Forbidden', { status: 403 });
  }
  
  return user;
}