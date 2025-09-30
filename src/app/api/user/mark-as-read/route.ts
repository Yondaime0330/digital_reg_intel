import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { RegulationRead } from '@/models';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { user_id, regulation_ids } = await request.json();

    if (!user_id || !regulation_ids || !Array.isArray(regulation_ids)) {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }

    // Insert all reads
    const reads = regulation_ids.map((regulation_id) => ({
      user_id,
      regulation_id,
      created_at: new Date(),
    }));

    // Use insertMany with ordered: false to continue even if some already exist
    await RegulationRead.insertMany(reads, { ordered: false }).catch((error) => {
      // Ignore duplicate key errors
      if (error.code !== 11000) {
        throw error;
      }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error marking as read:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
