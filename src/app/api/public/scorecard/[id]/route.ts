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

    // Validate the ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid scorecard ID format' }, { status: 400 });
    }

    // Fetch the scorecard without user verification (public access)
    const scorecard = await Scorecard.findOne({
      _id: id,
    })
      .select({
        _id: 1,
        'input.company': 1,
        result: 1,
        created_at: 1,
      })
      .lean()
      .exec();

    if (!scorecard) {
      return NextResponse.json(
        {
          error: 'Scorecard not found',
        },
        { status: 404 }
      );
    }

    // Return the scorecard data with the new structure
    // Note: We exclude sensitive information like user ID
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
    console.error('Error fetching public scorecard:', error);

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

