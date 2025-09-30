import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { AlertPreference } from '@/models';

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

    const preferences = await AlertPreference.findOne({ user_id: userId }).lean().exec();

    if (!preferences) {
      return NextResponse.json({}, { status: 200 }); // Return empty object if no preferences
    }

    return NextResponse.json(preferences);
  } catch (error) {
    console.error('Error fetching alert preferences:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
