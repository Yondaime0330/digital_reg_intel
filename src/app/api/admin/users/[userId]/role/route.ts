import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models/User';
import { withAdminAuth } from '@/lib/admin-middleware';

// PUT /api/admin/users/[userId]/role - Update user system role
export async function PUT(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  return withAdminAuth(request, async (req, user) => {
    try {
      const body = await request.json();
      const { role } = body;

      // Validate role
      if (!role || !['admin', 'user'].includes(role)) {
        return NextResponse.json(
          { error: 'Invalid role. Must be "admin" or "user"' },
          { status: 400 }
        );
      }

      await connectToMongoDB();

      const existingUser = await User.findById(params.userId);
      if (!existingUser) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
      }

      // Prevent users from changing their own role
      if (user.id === params.userId) {
        return NextResponse.json(
          { error: 'You cannot change your own role' },
          { status: 403 }
        );
      }

      // Update user role
      const updatedUser = await User.findByIdAndUpdate(
        params.userId,
        {
          role: role,
          updated_at: new Date()
        },
        { new: true }
      );

      if (!updatedUser) {
        return NextResponse.json({ error: 'Failed to update user role' }, { status: 500 });
      }

      return NextResponse.json({
        success: true,
        message: `User role updated to ${role}`,
        user: {
          id: String(updatedUser._id),
          email: updatedUser.email,
          username: updatedUser.username,
          role: updatedUser.role
        }
      });

    } catch (error) {
      console.error('Error updating user role:', error);
      return NextResponse.json(
        { error: 'Failed to update user role' },
        { status: 500 }
      );
    }
  });
}
