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
import { createServerSupabaseClient, createAdminSupabaseClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    console.log("=== DEBUG: POST /api/upload START ===");
    
    // Require authentication
    console.log("DEBUG: Authenticating user...");
    const user = await requireAuth(request);
    console.log("DEBUG: User authenticated:", { id: user.id, email: user.email });
    
    // Parse the form data
    console.log("DEBUG: Parsing form data...");
    const formData = await request.formData();
    const file = formData.get('file') as File;
    console.log("DEBUG: File received:", {
      name: file?.name,
      type: file?.type,
      size: file?.size,
    });
    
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
    const filePath = `uploads/${user.supabaseId}/${fileName}`; // Use Supabase ID for RLS policies
    
    console.log("DEBUG: Using Supabase ID for storage path:", user.supabaseId);
    console.log("DEBUG: Database ID for file record:", user.id);
    
    // Upload the file to Supabase Storage
    console.log("DEBUG: Creating Supabase client...");
    // Temporarily use admin client to bypass RLS and test upload
    const supabase = createAdminSupabaseClient();
    console.log("DEBUG: Using admin client to bypass RLS for testing");
    
    // Ensure the directory exists
    console.log("DEBUG: Checking upload directory for Supabase user:", user.supabaseId);
    const { error: dirError } = await supabase.storage
      .from('uploads')
      .list(`${user.supabaseId}`);
    
    console.log("DEBUG: Directory check result:", { dirError });
    
    if (dirError && dirError.message !== 'The resource was not found') {
      console.error("DEBUG: Directory check failed:", dirError);
      return NextResponse.json(
        { error: 'Failed to check upload directory', details: dirError.message },
        { status: 500 }
      );
    }
    
    // Convert the file to ArrayBuffer
    console.log("DEBUG: Converting file to ArrayBuffer...");
    const arrayBuffer = await file.arrayBuffer();
    console.log("DEBUG: ArrayBuffer created, size:", arrayBuffer.byteLength);
    
    // Upload the file
    console.log("DEBUG: Uploading file to path:", filePath);
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('uploads')
      .upload(filePath, arrayBuffer, {
        contentType: file.type,
        upsert: true,
      });
    
    console.log("DEBUG: Upload result:", { uploadData, uploadError });
    
    if (uploadError) {
      console.error('DEBUG: Supabase upload error:', uploadError);
      return NextResponse.json(
        { error: 'Failed to upload file to storage', details: uploadError.message },
        { status: 500 }
      );
    }
    
    console.log("DEBUG: File uploaded successfully to storage");
    
    // Create a record in the database
    try {
      console.log("DEBUG: Creating file record in database...");
      const fileRecord = await prisma.file.create({
        data: {
          path: filePath,
          filename: file.name,
          mimeType: file.type,
          size: file.size,
          userId: user.id,
        },
      });
      console.log("DEBUG: File record created:", { id: fileRecord.id, path: fileRecord.path });
      
      // Get public URL for the uploaded file
      console.log("DEBUG: Getting public URL...");
      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(filePath);
      console.log("DEBUG: Public URL:", publicUrl);
      
      console.log("=== DEBUG: POST /api/upload SUCCESS ===");
      return NextResponse.json({
        fileId: fileRecord.id,
        fileName: file.name,
        filePath: filePath,
        publicUrl: publicUrl,
        message: 'File uploaded successfully',
      });
    } catch (dbError) {
      console.error('DEBUG: Database error:', dbError);
      return NextResponse.json(
        { error: 'Failed to save file record to database', details: dbError instanceof Error ? dbError.message : 'Unknown database error' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.log("=== DEBUG: POST /api/upload ERROR ===");
    console.error('DEBUG: Upload error caught:', error);
    console.error('DEBUG: Error type:', typeof error);
    console.error('DEBUG: Error constructor:', error?.constructor?.name);
    
    if (error instanceof Response) {
      console.log("DEBUG: Auth error response");
      return error;
    }
    console.error('DEBUG: General upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload file', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}