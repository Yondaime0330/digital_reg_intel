import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { RegulationRead } from '@/models';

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

    const reads = await RegulationRead.find({ user_id: userId }).lean().exec();

    return NextResponse.json(reads);
  } catch (error) {
    console.error('Error fetching regulation reads:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
