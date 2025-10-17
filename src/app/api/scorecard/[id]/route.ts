import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Scorecard } from '@/models';
import mongoose from 'mongoose';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Ensure MongoDB connection is established
    await connectToMongoDB();

    const { id } = params;

    // Get userId from query params for authorization
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required for authorization' }, { status: 401 });
    }

    // Validate the ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid scorecard ID format' }, { status: 400 });
    }

    // Fetch the scorecard with only required fields and verify ownership
    const scorecard = await Scorecard.findOne({
      _id: id,
      user: userId, // Ensure the scorecard belongs to the requesting user
    })
      .select({
        _id: 1,
        'input.company': 1,
        'input.industry_focus': 1,
        'input.jurisdictions': 1,
        'input.used_docs': 1,
        result: 1,
        created_at: 1,
      })
      .lean()
      .exec();

    if (!scorecard) {
      return NextResponse.json(
        {
          error: 'Scorecard not found or access denied',
        },
        { status: 404 }
      );
    }

    // Return the scorecard data with the new structure
    return NextResponse.json({
      _id: scorecard._id.toString(),
      id: scorecard._id.toString(),
      company_name: scorecard.input?.company || 'N/A',
      industry_focus: scorecard.input?.industry_focus || [],
      jurisdictions: scorecard.input?.jurisdictions || [],
      used_docs: scorecard.input?.used_docs || [],
      result: scorecard.result || {},
      created_at: scorecard.created_at,
    });
  } catch (error) {
    console.error('Error fetching scorecard:', error);

    // More specific error messages for debugging
    if (error instanceof Error) {
      if (error.message.includes('bufferCommands')) {
        return NextResponse.json(
          { error: 'Database connection error. Please try again.' },
          { status: 503 }
        );
      }
    }

    return NextResponse.json({ error: 'Failed to fetch scorecard' }, { status: 500 });
  }
}
