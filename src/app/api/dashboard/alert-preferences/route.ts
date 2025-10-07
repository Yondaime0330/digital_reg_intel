import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { AlertPreference } from '@/models/AlertPreference';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    await connectToDatabase();

    const preferences = await AlertPreference.findOne({ user_id: userId });
    
    if (!preferences) {
      // Return default preferences if none exist
      return NextResponse.json({
        preferences: {
          user_id: userId,
          risk_level: 'Medium',
          alert_frequency: 'Daily',
          preferred_agencies: ['SEC', 'FCA', 'ESMA'],
          preferred_jurisdictions: ['US', 'EU', 'UK'],
          preferred_domains: ['Crypto', 'AI', 'DeFi'],
          updated_at: new Date()
        },
        isNew: true
      });
    }

    return NextResponse.json({ 
      preferences,
      isNew: false
    });

  } catch (error) {
    console.error('Error fetching alert preferences:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alert preferences' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, preferences } = body;
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    await connectToDatabase();

    // Update or create alert preferences
    const updatedPreferences = await AlertPreference.findOneAndUpdate(
      { user_id: userId },
      {
        user_id: userId,
        risk_level: preferences.risk_level || 'Medium',
        alert_frequency: preferences.alert_frequency || 'Daily',
        preferred_agencies: preferences.preferred_agencies || [],
        preferred_jurisdictions: preferences.preferred_jurisdictions || [],
        preferred_domains: preferences.preferred_domains || [],
        updated_at: new Date()
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ 
      success: true,
      preferences: updatedPreferences
    });

  } catch (error) {
    console.error('Error updating alert preferences:', error);
    return NextResponse.json(
      { error: 'Failed to update alert preferences' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    await connectToDatabase();

    await AlertPreference.deleteOne({ user_id: userId });

    return NextResponse.json({ 
      success: true,
      message: 'Alert preferences deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting alert preferences:', error);
    return NextResponse.json(
      { error: 'Failed to delete alert preferences' },
      { status: 500 }
    );
  }
}
