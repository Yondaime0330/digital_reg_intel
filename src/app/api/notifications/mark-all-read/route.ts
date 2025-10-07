import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Notification } from '@/models/Notification';

export const dynamic = 'force-dynamic';

// PUT /api/notifications/mark-all-read - Mark all notifications as read for a user
export async function PUT(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const { userId, category } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Build query
    const query: any = { user_id: userId, isRead: false };
    
    if (category && category !== 'all') {
      query.category = category;
    }

    // Update all unread notifications
    const result = await Notification.updateMany(
      query,
      { 
        isRead: true,
        updated_at: new Date()
      }
    );

    return NextResponse.json({
      success: true,
      message: `Marked ${result.modifiedCount} notifications as read`,
      modifiedCount: result.modifiedCount
    });

  } catch (error) {
    console.error('Error marking notifications as read:', error);
    return NextResponse.json(
      { error: 'Failed to mark notifications as read' },
      { status: 500 }
    );
  }
}
