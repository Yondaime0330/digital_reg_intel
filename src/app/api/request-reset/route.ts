import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models';
import { sendPasswordResetLinkEmail } from '@/lib/emailService';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { success: false, message: 'Email is required' },
        { status: 400 }
      );
    }

    // Normalize email to lowercase
    const normalizedEmail = email.toLowerCase().trim();

    // Find user by email
    const user = await User.findOne({ email: normalizedEmail });

    // For security, always return success even if user doesn't exist
    // This prevents email enumeration attacks
    if (!user) {
      return NextResponse.json(
        { 
          success: true, 
          message: 'If an account with that email exists, a password reset link has been sent.' 
        },
        { status: 200 }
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

    // Generate secure random token
    const resetToken = crypto.randomBytes(32).toString('hex');
    
    // Set expiration to 1 hour from now
    const resetExpires = new Date();
    resetExpires.setHours(resetExpires.getHours() + 1);

    // Save reset token and expiration to user
    await User.findByIdAndUpdate(user._id, {
      password_reset_token: resetToken,
      password_reset_expires: resetExpires,
      updated_at: new Date(),
    });

    // Send password reset email
    try {
      await sendPasswordResetLinkEmail(
        normalizedEmail,
        resetToken,
        user.username
      );
    } catch (emailError) {
      console.error('Error sending password reset email:', emailError);
      // Clear the token if email fails
      await User.findByIdAndUpdate(user._id, {
        password_reset_token: null,
        password_reset_expires: null,
        updated_at: new Date(),
      });
      
      return NextResponse.json(
        { 
          success: false, 
          message: 'Failed to send reset email. Please try again later.' 
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        message: 'If an account with that email exists, a password reset link has been sent.' 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Request reset API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        message: 'Internal server error' 
      },
      { status: 500 }
    );
  }
}