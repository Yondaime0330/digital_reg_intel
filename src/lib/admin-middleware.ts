import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models/User';
import { UserMetadata } from '@/models/UserMetadata';

export async function withAdminAuth(
  request: NextRequest,
  handler: (request: NextRequest, user: any) => Promise<NextResponse>
) {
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

    // Check if user has admin system role
    if (profile.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Get user metadata for additional info
    const userMetadata = await UserMetadata.findOne({ user_id: profile._id.toString() }).lean();

    // Create user object for handler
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

    return handler(request, userObject);
  } catch (error) {
    console.error('Admin auth middleware error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
  }
}
