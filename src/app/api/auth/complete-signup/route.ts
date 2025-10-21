import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User, UserMetadata } from '@/models';
import { generateAccessToken, generateRefreshToken } from '@/lib/auth';
import { convertStripeSubscriptionToInternal, extractCardDetails } from '@/lib/stripe-utils';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { customerId, subscriptionId, sessionId } = await request.json();

    if (!customerId || !subscriptionId || !sessionId) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get session details from Stripe to retrieve user data
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const session = await stripe.checkout.sessions.retrieve(sessionId);
    
    if (!session || session.payment_status !== 'paid') {
      return NextResponse.json(
        { success: false, message: 'Payment not completed' },
        { status: 400 }
      );
    }

    // Parse user data from session metadata
    const userData = JSON.parse(session.metadata?.userData || '{}');
    const { username, email, password, role, twofa_enabled, plan, inviteId } = userData;

    if (!username || !email || !password) {
      return NextResponse.json(
        { success: false, message: 'Invalid session data' },
        { status: 400 }
      );
    }

    // Check if user already exists (in case of retry)
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      // If user exists, update their subscription instead of creating new user
      const userId = (existingUser._id as any).toString();
      
      // Get subscription details from Stripe
      const subscriptionIdString = typeof subscriptionId === 'string' ? subscriptionId : subscriptionId.id || subscriptionId.toString();
      const subscription = await stripe.subscriptions.retrieve(subscriptionIdString);
      const paymentMethodId = subscription.default_payment_method as string;
      const cardDetails = await extractCardDetails(stripe, paymentMethodId);
      const subscriptionData = convertStripeSubscriptionToInternal(subscription, cardDetails);

      // Update existing user with subscription data
      const updatedUser = await User.findByIdAndUpdate(
        userId,
        {
          stripe_customer_id: typeof customerId === 'string' ? customerId : customerId.id || customerId.toString(),
          stripe_subscription_id: subscriptionIdString,
          stripe_payment_method: paymentMethodId,
          subscription: subscriptionData,
          updated_at: new Date(),
        },
        { new: true }
      );

      if (!updatedUser) {
        return NextResponse.json(
          { success: false, message: 'Failed to update existing user' },
          { status: 500 }
        );
      }

      // Generate tokens for existing user
      const accessToken = generateAccessToken(userId, updatedUser.email);
      const refreshToken = generateRefreshToken(userId, updatedUser.email);

      return NextResponse.json({
        success: true,
        message: 'Signup completed successfully (existing user)',
        user: {
          id: userId,
          email: updatedUser.email,
          username: updatedUser.username,
          subscription: updatedUser.subscription,
          twofa_enabled: updatedUser.twofa_enabled,
          created_at: updatedUser.created_at,
          role: updatedUser.role,
        },
        session: {
          access_token: accessToken,
          refresh_token: refreshToken,
        },
      });
    }

    // Create the user account now that payment is successful
    let newUser;
    try {
      newUser = await User.create({
        username: username,
        email: email.toLowerCase(),
        password: password,
        role: role || 'user',
        twofa_enabled: twofa_enabled || false,
        created_at: new Date(),
      });
    } catch (error: any) {
      if (error.code === 11000) {
        // User already exists, find and update them instead
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
          const userId = (existingUser._id as any).toString();
          
          // Get subscription details from Stripe
          const subscriptionIdString = typeof subscriptionId === 'string' ? subscriptionId : subscriptionId.id || subscriptionId.toString();
          const subscription = await stripe.subscriptions.retrieve(subscriptionIdString);
          const paymentMethodId = subscription.default_payment_method as string;
          const cardDetails = await extractCardDetails(stripe, paymentMethodId);
          const subscriptionData = convertStripeSubscriptionToInternal(subscription, cardDetails);

          // Update existing user with subscription data
          const updatedUser = await User.findByIdAndUpdate(
            userId,
            {
              stripe_customer_id: typeof customerId === 'string' ? customerId : customerId.id || customerId.toString(),
              stripe_subscription_id: subscriptionIdString,
              stripe_payment_method: paymentMethodId,
              subscription: subscriptionData,
              updated_at: new Date(),
            },
            { new: true }
          );

          if (!updatedUser) {
            return NextResponse.json(
              { success: false, message: 'Failed to update existing user' },
              { status: 500 }
            );
          }

          // Generate tokens for existing user
          const accessToken = generateAccessToken(userId, updatedUser.email);
          const refreshToken = generateRefreshToken(userId, updatedUser.email);

          return NextResponse.json({
            success: true,
            message: 'Signup completed successfully (existing user)',
            user: {
              id: userId,
              email: updatedUser.email,
              username: updatedUser.username,
              subscription: updatedUser.subscription,
              twofa_enabled: updatedUser.twofa_enabled,
              created_at: updatedUser.created_at,
              role: updatedUser.role,
            },
            session: {
              access_token: accessToken,
              refresh_token: refreshToken,
            },
          });
        }
      }
      throw error; // Re-throw if it's not a duplicate key error
    }

    const userId = (newUser._id as any).toString();

    // Get subscription details from Stripe
    const subscriptionIdString = typeof subscriptionId === 'string' ? subscriptionId : subscriptionId.id || subscriptionId.toString();
    const subscription = await stripe.subscriptions.retrieve(subscriptionIdString);
    const paymentMethodId = subscription.default_payment_method as string;
    const cardDetails = await extractCardDetails(stripe, paymentMethodId);
    const subscriptionData = convertStripeSubscriptionToInternal(subscription, cardDetails);

    // Update user with subscription data
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        stripe_customer_id: typeof customerId === 'string' ? customerId : customerId.id || customerId.toString(),
        stripe_subscription_id: subscriptionIdString,
        stripe_payment_method: paymentMethodId,
        subscription: subscriptionData,
        updated_at: new Date(),
      },
      { new: true }
    );

    if (!updatedUser) {
      return NextResponse.json(
        { success: false, message: 'Failed to update user' },
        { status: 500 }
      );
    }

    // Create user metadata if it doesn't exist
    const existingMetadata = await UserMetadata.findOne({ user_id: userId });
    if (!existingMetadata) {
      await UserMetadata.create({
        user_id: userId,
        user_role: '',
        created_at: new Date(),
        updated_at: new Date(),
      });
    }

    // Generate tokens
    const accessToken = generateAccessToken(userId, updatedUser.email);
    const refreshToken = generateRefreshToken(userId, updatedUser.email);

    // Send welcome email (don't wait for it)
    fetch('/api/welcome-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: updatedUser.email,
        username: updatedUser.username,
      }),
    }).catch(err => console.error('Welcome email failed:', err));

    return NextResponse.json({
      success: true,
      message: 'Signup completed successfully',
      user: {
        id: userId,
        email: updatedUser.email,
        username: updatedUser.username,
        subscription: updatedUser.subscription,
        twofa_enabled: updatedUser.twofa_enabled,
        created_at: updatedUser.created_at,
        role: updatedUser.role,
      },
      session: {
        access_token: accessToken,
        refresh_token: refreshToken,
      },
    });
  } catch (error: any) {
    console.error('Complete signup error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Internal server error',
      },
      { status: 500 }
    );
  }
}
