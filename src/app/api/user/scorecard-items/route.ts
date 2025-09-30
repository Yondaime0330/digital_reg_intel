import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { ScorecardItem } from '@/models';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const items = await ScorecardItem.find({ user_id: userId }).lean().exec();

    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching scorecard items:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
