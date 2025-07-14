import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import { sendWelcomeEmail } from '@/lib/email-service';

/**
 * Admin User Management Endpoints
 * 
 * GET: List all users
 * POST: Create a new user
 */

// GET /api/admin/users - List all users
export async function GET(request: NextRequest) {
  try {
    await requireAdmin(request);

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        _count: {
          select: {
            files: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return NextResponse.json({ users });

  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

// POST /api/admin/users - Create a new user
export async function POST(request: NextRequest) {
  try {
    await requireAdmin(request);

    const { email, name, role = 'user' } = await request.json();

    // Validate input
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      );
    }

    if (role && !['user', 'admin'].includes(role)) {
      return NextResponse.json(
        { error: 'Role must be either "user" or "admin"' },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email already exists' },
        { status: 409 }
      );
    }

    // Create the user in our database
    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        name: name || null,
        role,
      }
    });

    // Create the user in Supabase Auth
    const { createAdminSupabaseClient } = await import('@/lib/supabase');
    const supabase = await createAdminSupabaseClient();
    
    // First check if user already exists in Supabase Auth
    const { data: { users: allUsers } } = await supabase.auth.admin.listUsers();
    const existingAuthUsers = allUsers?.filter(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );

    if (existingAuthUsers && existingAuthUsers.length > 0) {
      // User exists in Supabase Auth, update their metadata
      const authUserId = existingAuthUsers[0].id;
      const { error: updateError } = await supabase.auth.admin.updateUserById(
        authUserId,
        {
          email_confirm: true,
          user_metadata: { 
            id: user.id,
            name: name || null,
            role: role
          }
        }
      );
      
      if (updateError) {
        // Rollback our database user if update fails
        await prisma.user.delete({ where: { id: user.id } });
        
        return NextResponse.json(
          { error: 'Failed to update user account' },
          { status: 500 }
        );
      }
    } else {
      // Create new user in Supabase Auth
      const { error: supabaseError } = await supabase.auth.admin.createUser({
        email: email.toLowerCase(),
        email_confirm: true, // Auto-confirm since admin created
        user_metadata: { 
          id: user.id,
          name: name || null,
          role: role
        }
      });
      
      if (supabaseError) {
        // Rollback our database user if Supabase fails
        await prisma.user.delete({ where: { id: user.id } });
        
        return NextResponse.json(
          { error: 'Failed to create user account' },
          { status: 500 }
        );
      }
    }

    // Send welcome email
    try {
      await sendWelcomeEmail(user.email, user.name || undefined);
    } catch {
      // Don't fail the request if email fails
    }

    return NextResponse.json({
      message: 'User created successfully',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      }
    });

  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}