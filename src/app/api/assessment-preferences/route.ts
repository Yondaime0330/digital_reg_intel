import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { AssessmentPreference } from '@/models';

export const dynamic = 'force-dynamic';

// GET - Retrieve user's assessment preferences
export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const companyId = searchParams.get('companyId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Find the most recent preferences for the user
    const preferences = await AssessmentPreference.findOne({ user_id: userId })
      .sort({ updated_at: -1 })
      .lean()
      .exec();

    if (!preferences) {
      return NextResponse.json({ preferences: null });
    }

    return NextResponse.json({
      success: true,
      preferences: preferences.preferences,
      updated_at: preferences.updated_at
    });
  } catch (error) {
    console.error('Error fetching assessment preferences:', error);
    return NextResponse.json({ error: 'Failed to fetch preferences' }, { status: 500 });
  }
}

// POST - Save user's assessment preferences
export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const { userId, companyId, preferences } = body;

    if (!userId || !preferences) {
      return NextResponse.json({ error: 'User ID and preferences are required' }, { status: 400 });
    }

    // Use companyId if provided, otherwise use userId as companyId
    const finalCompanyId = companyId || userId;

    // Upsert the preferences (update if exists, create if not)
    const updatedPreferences = await AssessmentPreference.findOneAndUpdate(
      { user_id: userId },
      {
        user_id: userId,
        company_id: finalCompanyId,
        preferences: preferences,
        updated_at: new Date(),
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      message: 'Assessment preferences saved successfully',
      preferences: updatedPreferences.preferences,
      updated_at: updatedPreferences.updated_at
    });
  } catch (error) {
    console.error('Error saving assessment preferences:', error);
    return NextResponse.json({ error: 'Failed to save preferences' }, { status: 500 });
  }
}
