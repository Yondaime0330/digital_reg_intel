import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { UserActivity } from '@/models';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { user_id, action_type, action_description, metadata } = await request.json();
    if (!user_id || !action_type || !action_description) {
      return NextResponse.json({ 
        error: 'Missing required fields: user_id, action_type, action_description' 
      }, { status: 400 });
    }

    // Validate action_type
    const validActionTypes = ['scorecard', 'chat', 'settings', 'login', 'notification', 'regmonitor', 'regintelx'];
    if (!validActionTypes.includes(action_type)) {
      return NextResponse.json({ 
        error: `Invalid action_type. Must be one of: ${validActionTypes.join(', ')}` 
      }, { status: 400 });
    }

    // Create new activity record
    const newActivity = new UserActivity({
      user_id,
      action_type,
      action_description,
      metadata: metadata || {},
      created_at: new Date()
    });
    
    const savedActivity = await newActivity.save();

    return NextResponse.json({
      message: 'Activity logged successfully',
      activity_id: newActivity._id
    });

  } catch (error) {
    console.error('Error logging activity:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
