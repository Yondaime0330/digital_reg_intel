import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models/User';
import { UserMetadata } from '@/models/UserMetadata';
import { withAdminAuth } from '@/lib/admin-middleware';

// GET /api/admin/users - Fetch all users with pagination and filtering
async function getUsers(request: NextRequest, user: any) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const role = searchParams.get('role') || '';
    const status = searchParams.get('status') || '';
    const sortBy = searchParams.get('sortBy') || 'created_at';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Build query
    const query: any = {};
    
    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { username: { $regex: search, $options: 'i' } }
      ];
    }

    if (status === 'suspended') {
      query.is_suspended = true;
    } else if (status === 'active') {
      query.is_suspended = false;
    }

    // Add role filter to MongoDB query
    if (role) {
      query.role = role;
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get users with pagination
    const users = await User.find(query)
      .select('_id email username role has_paid twofa_enabled is_suspended suspended_at suspended_reason profile_image created_at updated_at')
      .sort({ [sortBy]: sortOrder === 'desc' ? -1 : 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    // Get total count for pagination
    const totalCount = await User.countDocuments(query);
    const totalPages = Math.ceil(totalCount / limit);

    // Get user metadata for each user
    const userIds = users.map(user => user._id.toString());
    const userMetadata = await UserMetadata.find({ user_id: { $in: userIds } }).lean();

    // Create metadata lookup
    const metadataMap = new Map();
    userMetadata.forEach(meta => {
      metadataMap.set(meta.user_id, meta);
    });

    // Combine user data with metadata
    const usersWithMetadata = users.map(user => {
      const metadata = metadataMap.get(user._id.toString());
      return {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        role: user.role, // System role (admin/user)
        has_paid: user.has_paid,
        twofa_enabled: user.twofa_enabled,
        is_suspended: user.is_suspended,
        suspended_at: user.suspended_at,
        suspended_reason: user.suspended_reason,
        profile_image: user.profile_image,
        created_at: user.created_at,
        updated_at: user.updated_at,
        job_title: metadata?.job_title || '',
        phone_number: metadata?.phone_number || '',
        user_role: metadata?.user_role || '', // Job role
        focus_domains: metadata?.focus_domains || [],
        jurisdictions: metadata?.jurisdictions || []
      };
    });

    return NextResponse.json({
      success: true,
      users: usersWithMetadata,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });

  } catch (error) {
    console.error('Error fetching users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    );
  }
}

// POST /api/admin/users - Create new user (admin only)
async function createUser(request: NextRequest, user: any) {
  try {
    const body = await request.json();
    const { email, username, password, role, job_title, phone_number, user_role, focus_domains, jurisdictions } = body;

    await connectToMongoDB();

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: username }]
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'User with this email or username already exists' },
        { status: 409 }
      );
    }

    // Create user with system role
    const newUser = await User.create({
      email: email.toLowerCase(),
      username,
      role: role || 'user', // System role (admin/user)
      has_paid: false,
      twofa_enabled: false,
      is_suspended: false,
      created_at: new Date()
    });

    // Create user metadata
    const userId = (newUser._id as any).toString();
    await UserMetadata.create({
      user_id: userId,
      job_title,
      phone_number,
      user_role: user_role, // Job role (different from system role)
      focus_domains: focus_domains || [],
      jurisdictions: jurisdictions || [],
      created_at: new Date(),
      updated_at: new Date()
    });

    return NextResponse.json({
      success: true,
      message: 'User created successfully',
      user: {
        id: userId,
        email: newUser.email,
        username: newUser.username,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('Error creating user:', error);
    return NextResponse.json(
      { error: 'Failed to create user' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return withAdminAuth(request, getUsers);
}

export async function POST(request: NextRequest) {
  return withAdminAuth(request, createUser);
}
