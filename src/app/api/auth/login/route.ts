import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models';
import {
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  isValidEmail,
} from '@/lib/auth';

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email or username is required')
    .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^[a-zA-Z0-9_.-]+$/.test(val), {
      message: 'Enter a valid email or username',
    }),
  password: z.string().min(1, 'Password is required'),
});

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();

    // Validate input
    const validationResult = loginSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: validationResult.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { email, password } = validationResult.data;

    // Check if input is email or username
    const isEmail = isValidEmail(email);

    // Find user by email or username
    const user = await User.findOne(isEmail ? { email: email.toLowerCase() } : { username: email })
      .lean()
      .exec();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid credentials',
        },
        { status: 401 }
      );
    }

    // Verify password
    if (!user.password) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid credentials',
        },
        { status: 401 }
      );
    }

    const isPasswordValid = await comparePassword(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid credentials',
        },
        { status: 401 }
      );
    }

    // Update last login date
    await User.findByIdAndUpdate(user._id, { 
      updated_at: new Date() 
    });

    // Generate tokens
    const accessToken = generateAccessToken(user._id.toString(), user.email);
    const refreshToken = generateRefreshToken(user._id.toString(), user.email);

    return NextResponse.json({
      success: true,
      message: 'Login successful',
      user: {
        id: user._id.toString(),
        email: user.email,
        username: user.username,
        subscription: user.subscription,
        twofa_enabled: user.twofa_enabled,
        created_at: user.created_at,
        last_login: new Date().toISOString(),
        role: user.role,
      },
      session: {
        access_token: accessToken,
        refresh_token: refreshToken,
      },
    });
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
