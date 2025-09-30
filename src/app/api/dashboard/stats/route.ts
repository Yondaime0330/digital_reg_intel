import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Scorecard, Session } from '@/models';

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

    // Get user's scorecards
    const scorecards = await Scorecard.find({ user: userId })
      .select('result.risk_level result.compliance_score')
      .lean()
      .exec();

    // Calculate statistics based on risk_level field
    let total = 0,
      low = 0,
      medium = 0,
      high = 0;

    scorecards.forEach((scorecard: any) => {
      total += 1;

      // Use risk_level string if available, otherwise fall back to compliance_score
      const riskLevel = scorecard.result?.risk_level?.toLowerCase();

      if (riskLevel === 'low') {
        low += 1;
      } else if (riskLevel === 'medium') {
        medium += 1;
      } else if (riskLevel === 'high') {
        high += 1;
      } else if (scorecard.result?.compliance_score !== undefined) {
        // Fallback to compliance_score if risk_level is not set
        const score = Number(scorecard.result.compliance_score);
        if (score <= 3) low += 1;
        else if (score <= 6) medium += 1;
        else if (score <= 10) high += 1;
      }
    });

    // Get sessions count
    const sessions = await Session.find({ user_id: userId }).countDocuments();

    return NextResponse.json({
      total,
      high,
      medium,
      low,
      sessions,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
