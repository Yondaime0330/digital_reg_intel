import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models/User';

export async function withRoleAuth(
  request: NextRequest,
  handler: (request: NextRequest, user: any) => Promise<NextResponse>,
  requiredRole: 'admin' | 'user' = 'user'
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

    // Check if user has required role
    if (requiredRole === 'admin' && profile.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    // Create user object for handler
    const userObject = {
      id: profile._id.toString(),
      email: profile.email,
      username: profile.username,
      role: profile.role, // System role (admin/user)
      subscription: profile.subscription,
      twofa_enabled: profile.twofa_enabled,
      is_suspended: profile.is_suspended,
      created_at: profile.created_at
    };

    return handler(request, userObject);
  } catch (error) {
    console.error('Role auth middleware error:', error);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
  }
}

// Helper function to check if user is admin
export function isAdmin(user: any): boolean {
  return user?.role === 'admin';
}

// Helper function to check if user has required role
export function hasRole(user: any, requiredRole: 'admin' | 'user'): boolean {
  if (requiredRole === 'admin') {
    return user?.role === 'admin';
  }
  return true; // All authenticated users have 'user' role or higher
}
