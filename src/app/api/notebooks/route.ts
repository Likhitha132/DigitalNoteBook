import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// Validation schema for notebook creation
const createNotebookSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(100, "Title must be less than 100 characters")
    .trim(),
});

// GET /api/notebooks - List all notebooks for authenticated user
export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuth(request);

    // Get all notebooks for the authenticated user
    const notebooks = await prisma.notebook.findMany({
      where: {
        userId: user.id,
      },
      orderBy: {
        createdAt: "desc", // Most recent first
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Transform the data to match the expected format
    const transformedNotebooks = notebooks.map((notebook) => ({
      id: notebook.id,
      title: notebook.title,
      dateStarted: notebook.createdAt.toISOString().split("T")[0], // Format as YYYY-MM-DD
      createdAt: notebook.createdAt.toISOString(),
      updatedAt: notebook.updatedAt.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      data: transformedNotebooks,
      count: transformedNotebooks.length,
    });
  } catch (error) {
    if (error instanceof Response) {
      return error; // Re-throw auth errors
    }

    console.error("Error fetching notebooks:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch notebooks",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// POST /api/notebooks - Create a new notebook
export async function POST(request: NextRequest) {
  try {
    console.log("=== DEBUG: POST /api/notebooks START ===");
    
    // Log request headers for debugging auth
    console.log("Request headers:", Object.fromEntries(request.headers));
    
    // Require authentication
    console.log("DEBUG: Calling requireAuth...");
    const user = await requireAuth(request);
    console.log("DEBUG: User authenticated:", {
      id: user.id,
      email: user.email,
      role: user.role,
      userObject: user
    });

    // Parse and validate request body
    console.log("DEBUG: Parsing request body...");
    const body = await request.json();
    console.log("DEBUG: Request body received:", body);
    
    const validatedData = createNotebookSchema.parse(body);
    console.log("DEBUG: Validation successful:", validatedData);

    // Create the notebook in the database
    console.log("DEBUG: Creating notebook with data:", {
      title: validatedData.title,
      userId: user.id,
    });
    
    const notebook = await prisma.notebook.create({
      data: {
        title: validatedData.title,
        userId: user.id,
      },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        userId: true,
      },
    });
    
    console.log("DEBUG: Notebook created successfully:", notebook);

    // Transform the data to match the expected format
    const transformedNotebook = {
      id: notebook.id,
      title: notebook.title,
      dateStarted: notebook.createdAt.toISOString().split("T")[0],
      createdAt: notebook.createdAt.toISOString(),
      updatedAt: notebook.updatedAt.toISOString(),
    };
    
    console.log("DEBUG: Transformed notebook data:", transformedNotebook);
    console.log("=== DEBUG: POST /api/notebooks SUCCESS ===");

    return NextResponse.json(
      {
        success: true,
        data: transformedNotebook,
        message: "Notebook created successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.log("=== DEBUG: POST /api/notebooks ERROR ===");
    console.error("DEBUG: Error caught:", error);
    console.error("DEBUG: Error type:", typeof error);
    console.error("DEBUG: Error constructor:", error?.constructor?.name);
    
    if (error instanceof Response) {
      console.log("DEBUG: Auth error response:", {
        status: error.status,
        statusText: error.statusText,
      });
      return error; // Re-throw auth errors
    }

    if (error instanceof z.ZodError) {
      console.log("DEBUG: Validation error:", error.errors);
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          details: error.errors.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        },
        { status: 400 }
      );
    }

    console.error("DEBUG: Database/General error creating notebook:", error);
    console.error("DEBUG: Error stack:", error instanceof Error ? error.stack : "No stack trace");
    return NextResponse.json(
      {
        success: false,
        error: "Failed to create notebook",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
