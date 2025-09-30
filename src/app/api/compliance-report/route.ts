import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Scorecard } from '@/models';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Connect to MongoDB
    await connectToMongoDB();

    // Get userId from query params
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Fetch scorecards for the user
    const scorecards = await Scorecard.find({ user: userId })
      .select('_id input.company result.risk_level created_at')
      .sort({ created_at: -1 })
      .lean()
      .exec();

    // Transform the data to match the frontend format
    const transformedScorecards = scorecards.map((scorecard: any) => ({
      id: scorecard._id.toString(),
      company_name: scorecard.input?.company || 'N/A',
      risk_level: scorecard.result?.risk_level || 'Unknown',
      timestamp: scorecard.created_at || new Date().toISOString(),
    }));

    return NextResponse.json({
      scorecards: transformedScorecards,
      status: 'success',
    });
  } catch (error) {
    console.error('Error fetching scorecards:', error);
    return NextResponse.json({ error: 'Failed to fetch scorecards' }, { status: 500 });
  }
}
