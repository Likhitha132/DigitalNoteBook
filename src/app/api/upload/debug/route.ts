import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createServerSupabaseClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    console.log('=== Upload Debug Test ===');
    
    // Test 1: Authentication
    try {
      const user = await requireAuth(request);
      console.log('✅ Authentication successful, user:', user.id);
    } catch (authError) {
      console.log('❌ Authentication failed:', authError);
      return NextResponse.json({ error: 'Authentication failed', details: authError }, { status: 401 });
    }

    // Test 2: Database connection
    try {
      const userCount = await prisma.user.count();
      console.log('✅ Database connection successful, user count:', userCount);
    } catch (dbError) {
      console.log('❌ Database connection failed:', dbError);
      return NextResponse.json({ error: 'Database connection failed', details: dbError }, { status: 500 });
    }

    // Test 3: Supabase storage connection
    try {
      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase.storage.listBuckets();
      
      if (error) {
        console.log('❌ Supabase storage error:', error);
        return NextResponse.json({ error: 'Supabase storage error', details: error }, { status: 500 });
      }
      
      console.log('✅ Supabase storage connection successful');
      console.log('Available buckets:', data?.map(b => b.name) || []);
      
      // Check if uploads bucket exists
      const uploadsExists = data?.some(b => b.name === 'uploads');
      console.log('Uploads bucket exists:', uploadsExists);
      
    } catch (storageError) {
      console.log('❌ Supabase storage connection failed:', storageError);
      return NextResponse.json({ error: 'Supabase storage connection failed', details: storageError }, { status: 500 });
    }

    return NextResponse.json({ 
      success: true, 
      message: 'All systems operational',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Debug endpoint error:', error);
    return NextResponse.json({ 
      error: 'Debug test failed', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}