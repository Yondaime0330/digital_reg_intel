import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models/User';
import { withAdminAuth } from '@/lib/admin-middleware';
import { hashPassword } from '@/lib/auth';
import { sendPasswordResetEmail } from '@/lib/emailService';

// POST /api/admin/users/[userId]/reset-password - Reset user password
async function resetPassword(request: NextRequest, user: any, userId: string) {
  try {
    const body = await request.json();
    const { newPassword, sendEmail = true } = body;

    await connectToMongoDB();

    const existingUser = await User.findById(userId);
    if (!existingUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Generate new password if not provided
    const password = newPassword || generateRandomPassword();
    
    // Hash the new password
    const hashedPassword = await hashPassword(password);

    // Update user password
    await User.findByIdAndUpdate(userId, {
      password: hashedPassword,
      updated_at: new Date()
    });

    // Send email notification if requested
    if (sendEmail) {
      try {
        await sendPasswordResetEmail(existingUser.email, password);
      } catch (emailError) {
        console.error('Error sending password reset email:', emailError);
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Password reset successfully',
      newPassword: sendEmail ? undefined : password // Only return password if not sending email
    });

  } catch (error) {
    console.error('Error resetting password:', error);
    return NextResponse.json(
      { error: 'Failed to reset password' },
      { status: 500 }
    );
  }
}

// Helper function to generate random password
function generateRandomPassword(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  
  // Ensure at least one character from each category
  password += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
  password += 'abcdefghijklmnopqrstuvwxyz'[Math.floor(Math.random() * 26)];
  password += '0123456789'[Math.floor(Math.random() * 10)];
  password += '!@#$%^&*'[Math.floor(Math.random() * 8)];
  
  // Fill the rest randomly
  for (let i = 4; i < 12; i++) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  
  // Shuffle the password
  return password.split('').sort(() => Math.random() - 0.5).join('');
}

export async function POST(
  request: NextRequest,
  { params }: { params: { userId: string } }
) {
  return withAdminAuth(request, (req, user) => resetPassword(req, user, params.userId));
}
