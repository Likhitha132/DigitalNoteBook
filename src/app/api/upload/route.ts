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
        { error: 'Please select a file to upload' },
        { status: 400 }
      );
    }
    
    // Validate file name
    if (!file.name || file.name.trim() === '') {
      return NextResponse.json(
        { error: 'Invalid file name' },
        { status: 400 }
      );
    }
    
    // Validate file type (only jpg, jpeg, png)
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      return NextResponse.json(
        { error: 'Only JPG, JPEG, and PNG image files are allowed' },
        { status: 400 }
      );
    }
    
    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      const fileSizeMB = (file.size / (1024 * 1024)).toFixed(2);
      return NextResponse.json(
        { error: `File size (${fileSizeMB}MB) exceeds the 5MB limit` },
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
      console.error('Supabase upload error:', uploadError);
      return NextResponse.json(
        { error: 'Failed to upload file to storage', details: uploadError.message },
        { status: 500 }
      );
    }
    
    // Create a record in the database
    try {
      const fileRecord = await prisma.file.create({
        data: {
          path: filePath,
          filename: file.name,
          mimeType: file.type,
          size: file.size,
          userId: user.id,
        },
      });
      
      // Get public URL for the uploaded file
      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(filePath);
      
      return NextResponse.json({
        fileId: fileRecord.id,
        fileName: file.name,
        filePath: filePath,
        publicUrl: publicUrl,
        message: 'File uploaded successfully',
      });
    } catch (dbError) {
      console.error('Database error:', dbError);
      return NextResponse.json(
        { error: 'Failed to save file record to database', details: dbError instanceof Error ? dbError.message : 'Unknown database error' },
        { status: 500 }
      );
    }
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}