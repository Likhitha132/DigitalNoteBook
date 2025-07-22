import { NextRequest, NextResponse } from 'next/server';
import { OpenAI } from 'openai';
import { prisma } from '@/lib/prisma';
import { createAdminSupabaseClient } from '@/lib/supabase';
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
    console.log("=== DEBUG: POST /api/ai/image START ===");
    
    // Require authentication
    const user = await requireAuth(request);
    console.log("DEBUG: User authenticated:", { id: user.id, email: user.email });
    
    // Check if API key is available
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      console.error("DEBUG: OpenAI API key is missing");
      return NextResponse.json(
        { error: 'OpenAI API key is missing' },
        { status: 500 }
      );
    }
    console.log("DEBUG: OpenAI API key found");

    // Initialize OpenAI client
    const openai = new OpenAI({ apiKey });
    
    // Parse request body
    const { fileId } = await request.json();
    console.log("DEBUG: Request body:", { fileId });

    // Validate input
    if (!fileId) {
      return NextResponse.json(
        { error: 'File ID is required' },
        { status: 400 }
      );
    }

    // Get file metadata from database
    // Ensure user owns the file
    console.log("DEBUG: Looking for file with ID:", fileId, "and userId:", user.id);
    const file = await prisma.file.findFirst({
      where: { 
        id: parseInt(fileId),
        userId: user.id  // Only allow access to user's own files
      }
    });
    console.log("DEBUG: File found:", file);

    if (!file) {
      console.error("DEBUG: File not found or access denied");
      return NextResponse.json(
        { error: 'File not found or access denied' },
        { status: 404 }
      );
    }

    // Get signed URL for the file
    // Use admin client to match the upload endpoint
    const supabase = createAdminSupabaseClient();
    console.log("DEBUG: Using admin client for signed URL generation");
    
    // Generate a signed URL (try inside‑bucket path first, then fallback)
    const attemptSigned = async (path: string) =>
      supabase.storage.from('uploads').createSignedUrl(path, 300);

    // Try multiple path variations to handle Supabase's inconsistent path handling
    const pathVariations = [
      file.path.replace(/^uploads\//, ''), // Remove bucket prefix
      file.path, // Original path
      `${user.supabaseId}/${file.path.split('/').pop()}` // Just user ID and filename
    ];
    
    let signed = null;
    let signErr = null;
    
    for (const pathVariant of pathVariations) {
      console.log("DEBUG: Attempting signed URL with path:", pathVariant);
      ({ data: signed, error: signErr } = await attemptSigned(pathVariant));
      console.log("DEBUG: Attempt result:", { signed: !!signed, error: signErr?.message });
      
      if (signed?.signedUrl) {
        console.log("DEBUG: Success with path variant:", pathVariant);
        break;
      }
    }

    if (!signed?.signedUrl) {
      console.error("DEBUG: Failed to generate signed URL");
      return NextResponse.json(
        { error: 'Failed to generate signed URL' },
        { status: 500 }
      );
    }
    
    const finalImageUrl = signed.signedUrl;
    console.log("DEBUG: Got signed URL:", finalImageUrl.substring(0, 100) + "...");
    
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
    console.log("DEBUG: Calling OpenAI with model gpt-4.1-mini");
    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-4.1-mini',
        messages: messages,
        temperature: 0.7,
      });
      console.log("DEBUG: OpenAI response received");
      
      const processedText = response.choices[0]?.message?.content ?? '';
      console.log("DEBUG: Processed text length:", processedText.length);

      console.log("=== DEBUG: POST /api/ai/image SUCCESS ===");
      return NextResponse.json({
        processedText,
        fileName: file.filename,
        fileSize: file.size
      });
    } catch (openaiError) {
      console.error("DEBUG: OpenAI API error:", openaiError);
      throw openaiError;
    }

  } catch (error) {
    console.log("=== DEBUG: POST /api/ai/image ERROR ===");
    console.error("DEBUG: Error details:", error);
    
    if (error instanceof Response) {
      return error;
    }
    return NextResponse.json(
      { error: 'Failed to process image', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
