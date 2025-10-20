import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models';

export async function withAuth(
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
      .select('_id username email subscription twofa_enabled created_at')
      .lean()
      .exec();

    if (!profile) {
      return NextResponse.json({ error: 'User profile not found' }, { status: 404 });
    }

    // Create user object for handler
    const userObject = {
      id: profile._id.toString(),
      email: profile.email,
      username: profile.username,
      subscription: profile.subscription,
      twofa_enabled: profile.twofa_enabled,
      created_at: profile.created_at,
    };

    return handler(request, userObject);
  } catch (error) {
    console.error('Auth middleware error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
  }
}
