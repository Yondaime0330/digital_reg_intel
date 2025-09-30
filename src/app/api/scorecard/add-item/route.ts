import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { ScorecardItem } from '@/models';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const {
      user_id,
      regulation_id,
      title,
      summary,
      urgency_label,
      jurisdiction,
      agency,
      why_this_matters,
      updated_at,
    } = body;

    if (!user_id || !regulation_id) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Check if already exists
    const existing = await ScorecardItem.findOne({ user_id, regulation_id }).lean().exec();

    if (existing) {
      return NextResponse.json({ error: 'Already in scorecard' }, { status: 409 });
    }

    // Create new scorecard item
    await ScorecardItem.create({
      user_id,
      regulation_id,
      title,
      summary,
      urgency_label,
      jurisdiction,
      agency,
      why_this_matters,
      updated_at,
      created_at: new Date(),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error adding to scorecard:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
