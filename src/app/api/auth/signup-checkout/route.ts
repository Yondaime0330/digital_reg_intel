import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import Stripe from 'stripe';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models';
import { hashPassword } from '@/lib/auth';

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const signupCheckoutSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  plan: z.enum(['monthly', 'yearly']),
  inviteId: z.string().optional().nullable(),
});

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();

    // Validate input
    const validationResult = signupCheckoutSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: validationResult.error.errors[0].message,
        },
        { status: 400 }
      );
    }

    const { username, email, password, plan, inviteId } = validationResult.data;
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

    // Validate invite if provided
    if (inviteId) {
      const inviteRes = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/invite/${inviteId}`);
      const inviteData = await inviteRes.json();

      if (!inviteRes.ok || !inviteData) {
        return NextResponse.json(
          {
            success: false,
            message: 'Invalid invite link or invite not found',
          },
          { status: 400 }
        );
      }

      if (inviteData.invited_email !== normalizedEmail) {
        return NextResponse.json(
          {
            success: false,
            message: 'Invite does not match the provided email',
          },
          { status: 400 }
        );
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Store temporary signup data (not in database yet)
    const tempUserData = {
      username: username,
      email: normalizedEmail,
      password: hashedPassword,
      role: 'user',
      twofa_enabled: false,
      plan: plan,
      inviteId: inviteId,
    };

    // Create Stripe checkout session
    const origin = request.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL;
    
    const sessionConfig: any = {
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [
        {
          price: plan === 'monthly' ? process.env.MONTHLY_PRICE_ID! : process.env.YEARLY_PRICE_ID!,
          quantity: 1,
        },
      ],
      customer_email: normalizedEmail,
      subscription_data: {
        trial_period_days: 14, // 14-day free trial
        metadata: {
          username: username,
          plan: plan,
          inviteId: inviteId || '',
        },
      },
      metadata: {
        username: username,
        plan: plan,
        inviteId: inviteId || '',
        type: 'signup',
        userData: JSON.stringify(tempUserData), // Store user data in metadata
      },
      allow_promotion_codes: true,
      success_url: `${origin}/signup-payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/auth/sign-up?tab=signup`,
    };


    const session = await stripe.checkout.sessions.create(sessionConfig);

    return NextResponse.json({
      success: true,
      url: session.url,
      sessionId: session.id,
    });
  } catch (error: any) {
    console.error('Signup checkout error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Internal server error',
      },
      { status: 500 }
    );
  }
}
