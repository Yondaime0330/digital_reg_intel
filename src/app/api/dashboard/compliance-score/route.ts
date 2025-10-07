import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Scorecard } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Get the most recent scorecard for the user
    const latestScorecard = await Scorecard.findOne({ user: userId })
      .select('result.compliance_score result.risk_level result.urgency_level result.key_regulatory_areas_of_concern created_at')
      .sort({ created_at: -1 })
      .lean()
      .exec();

    if (!latestScorecard) {
      return NextResponse.json({
        complianceScore: 0,
        highRiskAreas: 0,
        lastScorecardDate: 'No scorecard found',
        hasData: false,
        riskLevel: 'Unknown',
      });
    }

    // Calculate high-risk areas from key regulatory areas of concern
    const highRiskAreas = latestScorecard.result?.key_regulatory_areas_of_concern?.length || 0;
    // Format the last scorecard date
    const lastScorecardDate = latestScorecard.created_at 
      ? new Date(latestScorecard.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })
      : 'Unknown';

    return NextResponse.json({
      complianceScore: latestScorecard.result?.compliance_score || 0,
      highRiskAreas,
      lastScorecardDate,
      hasData: true,
      riskLevel: latestScorecard.result?.risk_level || 'Unknown',
    });
  } catch (error) {
    console.error('Error fetching compliance score:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
