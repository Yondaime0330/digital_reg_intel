import { NextRequest, NextResponse } from 'next/server';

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

    console.log('Calling external API to select/deselect document:', {
      document: document_id,
      user: user_id,
      selected,
    });

    // Call external API to select/deselect document
    const response = await fetch('https://api.digitalregintel.com/api/v1/select-doc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        document: document_id,
        user: user_id,
        selected: selected,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('External API error:', response.status, errorText);
      return NextResponse.json(
        { error: 'Failed to update document selection status' },
        { status: response.status }
      );
    }

    const result = await response.json();
    console.log('External API response:', result);

    // Also update local scorecard if adding
    if (selected && body.title) {
      try {
        const { connectToMongoDB } = await import('@/lib/mongodb');
        const { ScorecardItem } = await import('@/models');

        await connectToMongoDB();

        // Check if already exists locally
        const existing = await ScorecardItem.findOne({
          user_id: user_id,
          regulation_id: document_id,
        })
          .lean()
          .exec();

        if (!existing) {
          // Create local scorecard item for backward compatibility
          await ScorecardItem.create({
            user_id,
            regulation_id: document_id,
            title: body.title,
            summary: body.summary,
            urgency_label: body.urgency_label,
            jurisdiction: body.jurisdiction,
            agency: body.agency,
            why_this_matters: body.why_this_matters,
            updated_at: body.updated_at || new Date().toISOString(),
            created_at: new Date(),
          });
        }
      } catch (localError) {
        console.error('Error updating local scorecard:', localError);
        // Don't fail the request if local update fails
      }
    } else if (!selected) {
      // Remove from local scorecard if deselecting
      try {
        const { connectToMongoDB } = await import('@/lib/mongodb');
        const { ScorecardItem } = await import('@/models');

        await connectToMongoDB();

        await ScorecardItem.deleteOne({
          user_id: user_id,
          regulation_id: document_id,
        });
      } catch (localError) {
        console.error('Error removing from local scorecard:', localError);
        // Don't fail the request if local removal fails
      }
    }

    return NextResponse.json({
      success: true,
      message: selected ? 'Added to scorecard' : 'Removed from scorecard',
      data: result,
    });
  } catch (error) {
    console.error('Error in select-doc route:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
