import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { connectToMongoDB } from '@/lib/mongodb';
import { User, UserMetadata } from '@/models';
import { hashPassword, generateAccessToken, generateRefreshToken } from '@/lib/auth';
import { signupSchema } from '@/lib/schemas/signupSchema';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();

    // Validate input
    const validationResult = signupSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: validationResult.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { username, email, password } = validationResult.data;
    const normalizedEmail = email.toLowerCase();

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: username }],
    })
      .lean()
      .exec();

    if (existingUser) {
      if (existingUser.email === normalizedEmail) {
        return NextResponse.json(
          {
            success: false,
            message: 'An account with this email already exists',
          },
          { status: 409 }
        );
      }
      if (existingUser.username === username) {
        return NextResponse.json(
          {
            success: false,
            message: 'Username is already taken',
          },
          { status: 409 }
        );
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user with default 'user' role
    const newUser = await User.create({
      username: username,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'user', // Default system role
      has_paid: false,
      twofa_enabled: false,
      created_at: new Date(),
    });

    // Create user metadata with default job role
    const userId = (newUser._id as any).toString();
    await UserMetadata.create({
      user_id: userId,
      user_role: '', // Job role (empty by default)
      created_at: new Date(),
      updated_at: new Date()
    });

    // Generate tokens
    const accessToken = generateAccessToken(userId, newUser.email);
    const refreshToken = generateRefreshToken(userId, newUser.email);

    return NextResponse.json({
      success: true,
      message: 'Account created successfully',
      user: {
        id: userId,
        email: newUser.email,
        username: newUser.username,
        has_paid: newUser.has_paid,
        twofa_enabled: newUser.twofa_enabled,
        created_at: newUser.created_at,
        role: newUser.role,
      },
      session: {
        access_token: accessToken,
        refresh_token: refreshToken,
      },
    });
  } catch (error) {
    console.error('Signup API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
      },
      { status: 500 }
    );
  }
}
