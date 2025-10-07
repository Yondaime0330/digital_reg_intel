import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Notification } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Get total unread notification count
    const unreadCount = await Notification.countDocuments({
      user_id: userId,
      isRead: false,
    });

    // Get total notification count
    const totalCount = await Notification.countDocuments({
      user_id: userId,
    });

    return NextResponse.json({
      unreadCount,
      totalCount,
    });
  } catch (error) {
    console.error('Error fetching notification count:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
