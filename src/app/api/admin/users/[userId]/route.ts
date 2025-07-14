import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

/**
 * Admin Single User Management Endpoints
 * 
 * GET: Get user details
 * PATCH: Update user
 * DELETE: Delete user
 */

// GET /api/admin/users/[userId] - Get user details
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await requireAdmin(request);
    const { userId } = await params;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        files: {
          select: {
            id: true,
            filename: true,
            size: true,
            createdAt: true,
          },
          orderBy: {
            createdAt: 'desc'
          }
        },
        _count: {
          select: {
            files: true,
          }
        }
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ user });

  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

// PATCH /api/admin/users/[userId] - Update user
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await requireAdmin(request);
    const { userId } = await params;

    const { name, role } = await request.json();

    // Validate role if provided
    if (role && !['user', 'admin'].includes(role)) {
      return NextResponse.json(
        { error: 'Role must be either "user" or "admin"' },
        { status: 400 }
      );
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        ...(name !== undefined && { name }),
        ...(role && { role }),
      }
    });

    return NextResponse.json({
      message: 'User updated successfully',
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
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/users/[userId] - Delete user
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    const { userId } = await params;

    // Prevent self-deletion
    if (admin.id === userId) {
      return NextResponse.json(
        { error: 'Cannot delete your own account' },
        { status: 400 }
      );
    }

    // Get user email before deletion
    const userToDelete = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true }
    });

    if (!userToDelete) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // Delete from Supabase Auth first
    const { createAdminSupabaseClient } = await import('@/lib/supabase');
    const supabase = await createAdminSupabaseClient();
    
    // Get the Supabase Auth user ID
    const { data: { users: allUsers } } = await supabase.auth.admin.listUsers();
    const authUsers = allUsers?.filter(
      (u) => u.email?.toLowerCase() === userToDelete.email.toLowerCase()
    );

    if (authUsers && authUsers.length > 0) {
      const authUserId = authUsers[0].id;
      const { error: deleteError } = await supabase.auth.admin.deleteUser(authUserId);
      
      if (deleteError) {
        console.error('Failed to delete user from Supabase Auth:', deleteError);
        // Continue with local deletion even if Supabase deletion fails
      }
    }

    // Delete user from our database (cascades to files and magic links)
    await prisma.user.delete({
      where: { id: userId }
    });

    return NextResponse.json({
      message: 'User deleted successfully'
    });

  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}