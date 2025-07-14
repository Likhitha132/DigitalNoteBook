/**
 * File Upload API Route
 * 
 * This endpoint handles image file uploads to Supabase Storage.
 * It validates the file type and size, uploads to storage, and creates
 * a database record tracking the file information.
 * 
 * Expected form data:
 * - file: Image file (max 5MB, image/* types only)
 * - userId: Optional user ID (defaults to 'anonymous')
 * 
 * Returns:
 * - fileId: Database ID of the uploaded file record
 * - fileName: Original filename
 * - message: Success message
 */

import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { createServerSupabaseClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuth(request);
    
    // Parse the form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'Only image files are allowed' },
        { status: 400 }
      );
    }
    
    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }
    
    // Generate a unique filename using built-in crypto.randomUUID()
    const fileExtension = file.name.split('.').pop() || 'png';
    const fileName = `${crypto.randomUUID()}.${fileExtension}`;
    const filePath = `uploads/${user.id}/${fileName}`;
    
    // Upload the file to Supabase Storage
    const supabase = await createServerSupabaseClient();
    
    // Ensure the directory exists
    const { error: dirError } = await supabase.storage
      .from('uploads')
      .list(`${user.id}`);
    
    if (dirError && dirError.message !== 'The resource was not found') {
      return NextResponse.json(
        { error: 'Failed to check upload directory' },
        { status: 500 }
      );
    }
    
    // Convert the file to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    
    // Upload the file
    const { error: uploadError } = await supabase.storage
      .from('uploads')
      .upload(filePath, arrayBuffer, {
        contentType: file.type,
        upsert: true,
      });
    
    if (uploadError) {
      return NextResponse.json(
        { error: 'Failed to upload file' },
        { status: 500 }
      );
    }
    
    // Create a record in the database
    const fileRecord = await prisma.file.create({
      data: {
        path: filePath,
        filename: file.name,
        mimeType: file.type,
        size: file.size,
        userId: user.id,
      },
    });
    
    return NextResponse.json({
      fileId: fileRecord.id,
      fileName: file.name,
      message: 'File uploaded successfully',
    });
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    return NextResponse.json(
      { error: 'Failed to upload file' },
      { status: 500 }
    );
  }
}