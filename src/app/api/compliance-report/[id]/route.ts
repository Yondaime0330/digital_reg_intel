import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { ComplianceReport } from '@/models';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectToMongoDB();

    const { id } = params;

    const report = await ComplianceReport.findById(id).lean().exec();

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error('Error fetching report:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
