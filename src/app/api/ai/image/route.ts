import { NextRequest, NextResponse } from 'next/server';
import { OpenAI } from 'openai';
import { prisma } from '@/lib/prisma';
import { createServerSupabaseClient } from '@/lib/supabase';
import { requireAuth } from '@/lib/auth';

/**
 * Generic AI image processing endpoint
 * 
 * This template uses OpenAI's chat completions API with vision capabilities.
 * 
 * IMPORTANT: The model 'gpt-4.1-mini' is OpenAI's newest model as of 2025
 * with vision support. Do not change this to gpt-4o-mini, gpt-4-vision, 
 * or gpt-4 - those are older models.
 * 
 * Modify the system message and prompt for your use case.
 */
export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuth(request);
    
    // Check if API key is available
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key is missing' },
        { status: 500 }
      );
    }

    // Initialize OpenAI client
    const openai = new OpenAI({ apiKey });
    
    // Parse request body
    const { fileId } = await request.json();

    // Validate input
    if (!fileId) {
      return NextResponse.json(
        { error: 'File ID is required' },
        { status: 400 }
      );
    }

    // Get file metadata from database
    // Ensure user owns the file
    const file = await prisma.file.findFirst({
      where: { 
        id: parseInt(fileId),
        userId: user.id  // Only allow access to user's own files
      }
    });

    if (!file) {
      return NextResponse.json(
        { error: 'File not found or access denied' },
        { status: 404 }
      );
    }

    // Get signed URL for the file
    const supabase = await createServerSupabaseClient();
    
    // Generate a signed URL (try inside‑bucket path first, then fallback)
    const attemptSigned = async (path: string) =>
      supabase.storage.from('uploads').createSignedUrl(path, 300);

    const cleanPath = file.path.replace(/^uploads\//, '');
    let { data: signed, error: signErr } = await attemptSigned(cleanPath);

    if (signErr?.message?.includes('Object not found')) {
      ({ data: signed, error: signErr } = await attemptSigned(file.path));
    }

    if (!signed?.signedUrl) {
      return NextResponse.json(
        { error: 'Failed to generate signed URL' },
        { status: 500 }
      );
    }
    
    const finalImageUrl = signed.signedUrl;
    
    // Create messages for OpenAI Chat Completions API
    const messages = [
      {
        role: "system" as const,
        content: 'You are a helpful AI assistant that extracts text from images. Your task is to identify and transcribe all readable text from the image accurately, maintaining the original formatting and structure as much as possible.'
      },
      {
        role: "user" as const,
        content: [
          { 
            type: "text" as const, 
            text: 'Please extract all readable text from this image. Include all text you can see, maintaining the original structure and formatting. If there are handwritten notes, equations, diagrams with labels, or printed text, include all of it. If no text is visible, respond with "No readable text found in this image."' 
          },
          { 
            type: "image_url" as const, 
            image_url: {
              url: finalImageUrl
            }
          }
        ]
      }
    ];
    
    // Call OpenAI Chat Completions API
    const response = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      messages: messages,
      temperature: 0.7,
    });
    
    const processedText = response.choices[0]?.message?.content ?? '';


    return NextResponse.json({
      processedText,
      fileName: file.filename,
      fileSize: file.size
    });

  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    return NextResponse.json(
      { error: 'Failed to process image' },
      { status: 500 }
    );
  }
}
