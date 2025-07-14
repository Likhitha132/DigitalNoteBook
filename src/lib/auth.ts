import { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';
import { prisma } from '@/lib/prisma';

export interface AuthUser {
  id: string;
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
    
    if (!user) {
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
    
    // If user doesn't exist in our DB, they're not authorized
    if (!dbUser) {
      return null;
    }
    
    return dbUser;
  } catch {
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