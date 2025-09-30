import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { ComplianceReport, Session } from '@/models';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const companyId = searchParams.get('companyId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Get user's company reports
    let reports;
    if (companyId) {
      reports = await ComplianceReport.find({ company_id: companyId })
        .select('compliance_score')
        .lean()
        .exec();
    } else {
      reports = await ComplianceReport.find({ user_id: userId })
        .select('compliance_score')
        .lean()
        .exec();
    }

    // Calculate statistics
    let total = 0,
      low = 0,
      medium = 0,
      high = 0;

    reports.forEach((report: any) => {
      const score = Number(report.compliance_score ?? 0);
      total += 1;
      if (score <= 3) low += 1;
      else if (score <= 6) medium += 1;
      else if (score <= 10) high += 1;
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
