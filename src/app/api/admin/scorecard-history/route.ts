import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/admin-middleware';
import { connectToMongoDB } from '@/lib/mongodb';
import { Scorecard } from '@/models';
import { User } from '@/models/User';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  return withAdminAuth(request, async (req, user) => {
    try {
      await connectToMongoDB();

      // Get query parameters
      const searchParams = req.nextUrl.searchParams;
      const page = parseInt(searchParams.get('page') || '1');
      const limit = parseInt(searchParams.get('limit') || '10');
      const search = searchParams.get('search') || '';
      const userType = searchParams.get('userType') || 'all'; // 'all', 'registered', 'unregistered'

      // Calculate pagination
      const skip = (page - 1) * limit;

      // Build search query
      let searchQuery: any = {};

      // Filter by user type
      if (userType === 'registered') {
        // Registered users: user field is a valid MongoDB ObjectId (not starting with 'public_')
        searchQuery.user = { $exists: true, $not: { $regex: /^public_/ } };
      } else if (userType === 'unregistered') {
        // Unregistered users: user field starts with 'public_'
        searchQuery.user = { $regex: /^public_/ };
      }
      // If 'all', no user filter is applied

      // Add search functionality
      if (search) {
        searchQuery.$or = [
          { 'input.company': { $regex: search, $options: 'i' } },
          { 'result.risk_level': { $regex: search, $options: 'i' } },
          { user: { $regex: search, $options: 'i' } },
        ];
      }

      // Get total count for pagination
      const totalCount = await Scorecard.countDocuments(searchQuery);

      // Fetch scorecards with pagination
      const scorecards = await Scorecard.find(searchQuery)
        .select('_id user input result.created_at result.compliance_score result.risk_level result.urgency_level result.score_meaning created_at')
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec();

      // Get user information for registered users
      const userIds = scorecards
        .map((s: any) => s.user)
        .filter((u: string) => u && !u.startsWith('public_'));

      const users = await User.find({ _id: { $in: userIds } })
        .select('_id username email')
        .lean()
        .exec();

      const userMap = new Map(users.map((u: any) => [u._id.toString(), u]));

      // Transform the data
      const transformedScorecards = scorecards.map((scorecard: any) => {
        const isPublic = scorecard.user?.startsWith('public_');
        const email = isPublic ? scorecard.user.replace('public_', '') : null;
        const userInfo = isPublic
          ? null
          : userMap.get(scorecard.user?.toString() || '');

        return {
          id: scorecard._id.toString(),
          company_name: scorecard.input?.company || 'N/A',
          risk_level: scorecard.result?.risk_level || 'Unknown',
          compliance_score: scorecard.result?.compliance_score || 0,
          urgency_level: scorecard.result?.urgency_level || 'Unknown',
          score_meaning: scorecard.result?.score_meaning || '',
          timestamp: scorecard.created_at || new Date().toISOString(),
          user_type: isPublic ? 'unregistered' : 'registered',
          user_info: isPublic
            ? { email }
            : userInfo
            ? {
                id: userInfo._id.toString(),
                username: userInfo.username,
                email: userInfo.email,
              }
            : null,
        };
      });

      // Calculate pagination info
      const totalPages = Math.ceil(totalCount / limit);

      return NextResponse.json({
        data: transformedScorecards,
        pagination: {
          currentPage: page,
          totalPages,
          totalCount,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1,
        },
        status: 'success',
      });
    } catch (error) {
      console.error('Error fetching scorecard history:', error);
      return NextResponse.json(
        { error: 'Failed to fetch scorecard history' },
        { status: 500 }
      );
    }
  });
}

