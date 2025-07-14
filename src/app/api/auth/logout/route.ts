import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase';

/**
 * Logout Endpoint
 * 
 * Signs out the user from Supabase Auth.
 */
export async function POST() {
  const supabase = await createServerSupabaseClient();
  
  await supabase.auth.signOut();
  
  return NextResponse.json({ success: true });
}