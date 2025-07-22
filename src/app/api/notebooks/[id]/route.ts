import { NextRequest, NextResponse } from 'next/server';
import { requireAuth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// Validation schema for notebook updates
const updateNotebookSchema = z.object({
  title: z.string()
    .min(1, 'Title is required')
    .max(100, 'Title must be less than 100 characters')
    .trim(),
});

// Helper function to validate UUID format
const isValidUUID = (id: string) => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(id);
};

// GET /api/notebooks/[id] - Get a specific notebook
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const user = await requireAuth(request);
    
    // Resolve params promise (Next.js 15)
    const resolvedParams = await params;
    const notebookId = resolvedParams.id;
    
    // Validate UUID format
    if (!isValidUUID(notebookId)) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid notebook ID format',
        },
        { status: 400 }
      );
    }
    
    // Get the specific notebook for the authenticated user
    const notebook = await prisma.notebook.findUnique({
      where: {
        id: notebookId,
        userId: user.id, // Ensure user can only access their own notebooks
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        userId: true,
      },
    });

    if (!notebook) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Notebook not found',
        },
        { status: 404 }
      );
    }

    // Transform the data to match the expected format
    const transformedNotebook = {
      id: notebook.id,
      title: notebook.title,
      dateStarted: notebook.createdAt.toISOString().split('T')[0],
      createdAt: notebook.createdAt.toISOString(),
      updatedAt: notebook.updatedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: transformedNotebook,
    });
  } catch (error) {
    if (error instanceof Response) {
      return error; // Re-throw auth errors
    }
    
    console.error('Error fetching notebook:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to fetch notebook',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// PATCH /api/notebooks/[id] - Update a specific notebook
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const user = await requireAuth(request);
    
    // Resolve params promise (Next.js 15)
    const resolvedParams = await params;
    const notebookId = resolvedParams.id;
    
    // Validate UUID format
    if (!isValidUUID(notebookId)) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid notebook ID format',
        },
        { status: 400 }
      );
    }
    
    // Parse and validate request body
    const body = await request.json();
    const validatedData = updateNotebookSchema.parse(body);
    
    // Check if notebook exists and belongs to the user
    const existingNotebook = await prisma.notebook.findUnique({
      where: {
        id: notebookId,
        userId: user.id,
      },
    });

    if (!existingNotebook) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Notebook not found',
        },
        { status: 404 }
      );
    }
    
    // Update the notebook
    const updatedNotebook = await prisma.notebook.update({
      where: {
        id: notebookId,
        userId: user.id,
      },
      data: {
        title: validatedData.title,
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        userId: true,
      },
    });

    // Transform the data to match the expected format
    const transformedNotebook = {
      id: updatedNotebook.id,
      title: updatedNotebook.title,
      dateStarted: updatedNotebook.createdAt.toISOString().split('T')[0],
      createdAt: updatedNotebook.createdAt.toISOString(),
      updatedAt: updatedNotebook.updatedAt.toISOString(),
    };

    return NextResponse.json({
      success: true,
      data: transformedNotebook,
      message: 'Notebook updated successfully',
    });
  } catch (error) {
    if (error instanceof Response) {
      return error; // Re-throw auth errors
    }
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Validation failed',
          details: error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        },
        { status: 400 }
      );
    }
    
    console.error('Error updating notebook:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to update notebook',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// DELETE /api/notebooks/[id] - Delete a specific notebook
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Require authentication
    const user = await requireAuth(request);
    
    // Resolve params promise (Next.js 15)
    const resolvedParams = await params;
    const notebookId = resolvedParams.id;
    
    // Validate UUID format
    if (!isValidUUID(notebookId)) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Invalid notebook ID format',
        },
        { status: 400 }
      );
    }
    
    // Check if notebook exists and belongs to the user
    const existingNotebook = await prisma.notebook.findUnique({
      where: {
        id: notebookId,
        userId: user.id,
      },
    });

    if (!existingNotebook) {
      return NextResponse.json(
        { 
          success: false,
          error: 'Notebook not found',
        },
        { status: 404 }
      );
    }
    
    // Delete the notebook
    await prisma.notebook.delete({
      where: {
        id: notebookId,
        userId: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Notebook deleted successfully',
      deletedId: notebookId,
    });
  } catch (error) {
    if (error instanceof Response) {
      return error; // Re-throw auth errors
    }
    
    console.error('Error deleting notebook:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to delete notebook',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}