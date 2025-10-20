import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models/User';
import { UserMetadata } from '@/models/UserMetadata';
import { withAdminAuth } from '@/lib/admin-middleware';
import { hashPassword } from '@/lib/auth';

// GET /api/admin/users/[userId] - Get specific user details
async function getUser(request: NextRequest, user: any, userId: string) {
  try {
    await connectToMongoDB();

    const userData = await User.findById(userId)
      .select('_id email username role subscription twofa_enabled is_suspended suspended_at suspended_reason created_at updated_at')
      .lean();

    if (!userData) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const metadata = await UserMetadata.findOne({ user_id: userId }).lean();

    const userWithMetadata = {
      id: userData._id.toString(),
      email: userData.email,
      username: userData.username,
      role: userData.role, // System role (admin/user)
      subscription: userData.subscription,
      twofa_enabled: userData.twofa_enabled,
      is_suspended: userData.is_suspended,
      suspended_at: userData.suspended_at,
      suspended_reason: userData.suspended_reason,
      created_at: userData.created_at,
      updated_at: userData.updated_at,
      job_title: metadata?.job_title || '',
      phone_number: metadata?.phone_number || '',
      user_role: metadata?.user_role || '', // Job role
      focus_domains: metadata?.focus_domains || [],
      jurisdictions: metadata?.jurisdictions || []
    };

    return NextResponse.json({
      success: true,
      user: userWithMetadata
    });

  } catch (error) {
    console.error('Error fetching user:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user' },
      { status: 500 }
    );
  }
}

// PUT /api/admin/users/[userId] - Update user
async function updateUser(request: NextRequest, user: any, userId: string) {
  try {
    const body = await request.json();
    const { email, username, role, job_title, phone_number, user_role, focus_domains, jurisdictions } = body;

    await connectToMongoDB();

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update user basic info including system role
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        email: email || existingUser.email,
        username: username || existingUser.username,
        role: role || existingUser.role, // Update system role
        updated_at: new Date()
      },
      { new: true }
    );

    // Update or create user metadata
    await UserMetadata.findOneAndUpdate(
      { user_id: userId },
      {
        user_id: userId,
        job_title: job_title || '',
        phone_number: phone_number || '',
        user_role: user_role || '', // Job role (different from system role)
        focus_domains: focus_domains || [],
        jurisdictions: jurisdictions || [],
        updated_at: new Date()
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      message: 'User updated successfully'
    });

  } catch (error) {
    console.error('Error updating user:', error);
    return NextResponse.json(
      { error: 'Failed to update user' },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/users/[userId] - Delete user
async function deleteUser(request: NextRequest, user: any, userId: string) {
  try {
    await connectToMongoDB();

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Delete user and metadata
    await User.findByIdAndDelete(userId);
    await UserMetadata.findOneAndDelete({ user_id: userId });

    return NextResponse.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json(
      { error: 'Failed to delete user' },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  return withAdminAuth(request, (req, user) => getUser(req, user, params.userId));
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  return withAdminAuth(request, (req, user) => updateUser(req, user, params.userId));
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  return withAdminAuth(request, (req, user) => deleteUser(req, user, params.userId));
}
