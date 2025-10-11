import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models/User';
import { withAdminAuth } from '@/lib/admin-middleware';

// POST /api/admin/users/[userId]/suspend - Suspend user
async function suspendUser(request: NextRequest, user: any, userId: string) {
  try {
    const body = await request.json();
    const { reason } = body;

    await connectToMongoDB();

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (existingUser.is_suspended) {
      return NextResponse.json({ error: 'User is already suspended' }, { status: 400 });
    }

    await User.findByIdAndUpdate(userId, {
      is_suspended: true,
      suspended_at: new Date(),
      suspended_reason: reason || 'Suspended by administrator',
      updated_at: new Date()
    });

    return NextResponse.json({
      success: true,
      message: 'User suspended successfully'
    });

  } catch (error) {
    console.error('Error suspending user:', error);
    return NextResponse.json(
      { error: 'Failed to suspend user' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/users/[userId]/suspend - Unsuspend user
async function unsuspendUser(request: NextRequest, user: any, userId: string) {
  try {
    await connectToMongoDB();

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (!existingUser.is_suspended) {
      return NextResponse.json({ error: 'User is not suspended' }, { status: 400 });
    }

    await User.findByIdAndUpdate(userId, {
      is_suspended: false,
      suspended_at: null,
      suspended_reason: null,
      updated_at: new Date()
    });

    return NextResponse.json({
      success: true,
      message: 'User unsuspended successfully'
    });

  } catch (error) {
    console.error('Error unsuspending user:', error);
    return NextResponse.json(
      { error: 'Failed to unsuspend user' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  return withAdminAuth(request, (req, user) => suspendUser(req, user, params.userId));
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  return withAdminAuth(request, (req, user) => unsuspendUser(req, user, params.userId));
}
