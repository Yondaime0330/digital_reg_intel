import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models';
import { hashPassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { token, password } = await request.json();

    // Validate input
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Reset token is required' },
        { status: 400 }
      );
    }

    if (!password) {
      return NextResponse.json(
        { success: false, message: 'New password is required' },
        { status: 400 }
      );
    }

    // Validate password strength (minimum 8 characters)
    if (password.length < 8) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 8 characters long' },
        { status: 400 }
      );
    }

    // Find user with matching reset token
    const user = await User.findOne({
      password_reset_token: token,
      password_reset_expires: { $gt: new Date() }, // Token must not be expired
    });

    if (!user) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Invalid or expired reset token. Please request a new password reset.' 
        },
        { status: 400 }
      );
    }

    // Check if user is suspended
    if (user.is_suspended) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'This account has been suspended. Please contact support.' 
        },
        { status: 403 }
      );
    }

    // Hash the new password
    const hashedPassword = await hashPassword(password);

    // Update user password and clear reset token
    await User.findByIdAndUpdate(user._id, {
      password: hashedPassword,
      password_reset_token: null,
      password_reset_expires: null,
      updated_at: new Date(),
    });

    return NextResponse.json(
      { 
        success: true, 
        message: 'Password has been reset successfully. You can now log in with your new password.' 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Reset password API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}

