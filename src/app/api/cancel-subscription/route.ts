import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { connectToMongoDB } from '@/lib/mongodb';
import { User } from '@/models';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { subscriptionId, userId } = await request.json();

    if (!subscriptionId || !userId) {
      return NextResponse.json({ error: 'Missing subscriptionId or userId' }, { status: 400 });
    }

    // Cancel Stripe subscription
    await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });

    // Update subscription status to canceled
    await User.findByIdAndUpdate(userId, { 
      'subscription.status': 'canceled',
      updated_at: new Date()
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Error canceling subscription:', error);
    return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
  }
}
