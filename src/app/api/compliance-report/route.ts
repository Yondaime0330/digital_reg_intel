import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Scorecard } from '@/models';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Connect to MongoDB
    await connectToMongoDB();

    // Get query parameters
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Build search query
    let searchQuery: any = { user: userId };
    if (search) {
      searchQuery = {
        ...searchQuery,
        $or: [
          { 'input.company': { $regex: search, $options: 'i' } },
          { 'result.risk_level': { $regex: search, $options: 'i' } }
        ]
      };
    }

    // Get total count for pagination
    const totalCount = await Scorecard.countDocuments(searchQuery);

    // Fetch scorecards for the user with pagination
    const scorecards = await Scorecard.find(searchQuery)
      .select('_id input.company result.risk_level result.compliance_score result.urgency_level result.score_meaning created_at')
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    // Transform the data to match the frontend format
    const transformedScorecards = scorecards.map((scorecard: any) => ({
      id: scorecard._id.toString(),
      company_name: scorecard.input?.company || 'N/A',
      risk_level: scorecard.result?.risk_level || 'Unknown',
      compliance_score: scorecard.result?.compliance_score || 0,
      urgency_level: scorecard.result?.urgency_level || 'Unknown',
      score_meaning: scorecard.result?.score_meaning || '',
      timestamp: scorecard.created_at || new Date().toISOString(),
    }));

    // Calculate pagination info
    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      data: transformedScorecards,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      },
      status: 'success',
    });
  } catch (error) {
    console.error('Error fetching scorecards:', error);
    return NextResponse.json({ error: 'Failed to fetch scorecards' }, { status: 500 });
  }
}
