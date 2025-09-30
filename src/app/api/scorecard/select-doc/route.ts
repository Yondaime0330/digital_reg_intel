import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Selection } from '@/models';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { document_id, user_id, selected } = body;

    if (!document_id || !user_id || selected === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: document_id, user_id, and selected are required' },
        { status: 400 }
      );
    }

    console.log('Updating document selection:', {
      document: document_id,
      user: user_id,
      selected,
    });

    // Connect to database
    await connectToMongoDB();

    let result;

    if (selected) {
      // Add or update selection
      result = await Selection.findOneAndUpdate(
        {
          user: user_id,
          document: document_id,
        },
        {
          user: user_id,
          document: document_id,
          selected: true,
        },
        { upsert: true, new: true }
      );
    } else {
      // Remove selection or mark as unselected
      result = await Selection.findOneAndUpdate(
        {
          user: user_id,
          document: document_id,
        },
        {
          user: user_id,
          document: document_id,
          selected: false,
        },
        { upsert: true, new: true }
      );
    }

    console.log('Selection updated:', result);

    return NextResponse.json({
      success: true,
      message: selected ? 'Added to scorecard' : 'Removed from scorecard',
      data: {
        document: document_id,
        user: user_id,
        selected: selected,
      },
    });
  } catch (error) {
    console.error('Error in select-doc route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
