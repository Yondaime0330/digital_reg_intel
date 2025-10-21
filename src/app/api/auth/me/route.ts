import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models/User';
import { UserMetadata } from '@/models/UserMetadata';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Get the authorization header
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '') || request.cookies.get('access_token')?.value;

    if (!token) {
      return NextResponse.json({ error: 'No authentication token provided' }, { status: 401 });
    }

    // Verify the token
    const payload = verifyToken(token);

    if (!payload) {
      return NextResponse.json({ 
        error: 'Invalid or expired token',
        code: 'TOKEN_INVALID_OR_EXPIRED'
      }, { status: 401 });
    }

    // Get user profile from MongoDB
    await connectToMongoDB();
    const profile = await User.findById(payload.userId)
      .select('_id username email role subscription twofa_enabled is_suspended created_at')
      .lean()
      .exec();

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 });
    }

    // Check if user is suspended
    if (profile.is_suspended) {
      return NextResponse.json({ error: 'Account is suspended' }, { status: 403 });
    }

    // Get user metadata
    const userMetadata = await UserMetadata.findOne({ user_id: profile._id.toString() }).lean();

    // Create user object
    const userObject = {
      id: profile._id.toString(),
      email: profile.email,
      username: profile.username,
      role: profile.role, // System role (admin/user)
      subscription: profile.subscription,
      twofa_enabled: profile.twofa_enabled,
      is_suspended: profile.is_suspended,
      created_at: profile.created_at,
      job_title: userMetadata?.job_title || '',
      phone_number: userMetadata?.phone_number || '',
      user_role: userMetadata?.user_role || '', // Job role
      focus_domains: userMetadata?.focus_domains || [],
      jurisdictions: userMetadata?.jurisdictions || []
    };

    return NextResponse.json({
      success: true,
      user: userObject
    });

  } catch (error) {
    console.error('Get user info error:', error);
    return NextResponse.json({ error: 'Failed to get user information' }, { status: 500 });
  }
}
