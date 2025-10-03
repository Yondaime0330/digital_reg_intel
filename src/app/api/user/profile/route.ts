import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User, UserMetadata } from '@/models';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const user = await User.findById(userId)
      .select('username email has_paid twofa_enabled created_at stripe_subscription_id profile_image')
      .lean()
      .exec();

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get metadata
    const metadata = await UserMetadata.findOne({ user_id: userId }).lean().exec();
    
    console.log('User found:', user);
    console.log('Profile image in user:', user.profile_image);
    
    const responseData = {
      ...user,
      metadata,
    };
    
    console.log('Response data:', responseData);
    return NextResponse.json(responseData);
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const { userId, has_paid, stripe_subscription_id, stripe_customer_id } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const updated = await User.findByIdAndUpdate(
      userId,
      {
        has_paid,
        stripe_subscription_id,
        stripe_customer_id,
        updated_at: new Date(),
      },
      { new: true }
    );

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
