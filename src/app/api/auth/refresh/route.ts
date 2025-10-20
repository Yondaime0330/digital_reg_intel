import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
} from '@/lib/auth';

const refreshSchema = z.object({
  refresh_token: z.string().min(1, 'Refresh token is required'),
});

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();

    // Validate input
    const validationResult = refreshSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: validationResult.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { refresh_token } = validationResult.data;

    // Verify the refresh token
    const payload = verifyToken(refresh_token);

    if (!payload || payload.type !== 'refresh') {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid or expired refresh token',
        },
        { status: 401 }
      );
    }

    // Check if user still exists and is not suspended
    const user = await User.findById(payload.userId)
      .select('_id email username subscription twofa_enabled is_suspended created_at role')
      .lean()
      .exec();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'User not found',
        },
        { status: 404 }
      );
    }

    if (user.is_suspended) {
      return NextResponse.json(
        {
          success: false,
          message: 'Account is suspended',
        },
        { status: 403 }
      );
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken(user._id.toString(), user.email);
    const newRefreshToken = generateRefreshToken(user._id.toString(), user.email);

    return NextResponse.json({
      success: true,
      message: 'Tokens refreshed successfully',
      user: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        subscription: user.subscription,
        twofa_enabled: user.twofa_enabled,
        created_at: user.created_at,
        role: user.role,
      },
      session: {
        access_token: newAccessToken,
        refresh_token: newRefreshToken,
      },
    });
  } catch (error) {
    console.error('Refresh token API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
