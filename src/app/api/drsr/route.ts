import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { DRSR } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 401 });
    }

    const skip = (page - 1) * limit;

    // Build query
    const query: any = { user_id: userId };

    if (search) {
      query.$or = [
        { company_name: { $regex: search, $options: 'i' } },
        { company_description: { $regex: search, $options: 'i' } },
        { purpose: { $regex: search, $options: 'i' } },
      ];
    }

    // Fetch DRSRs
    const [drsrs, totalCount] = await Promise.all([
      DRSR.find(query)
        .sort({ created_at: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      DRSR.countDocuments(query),
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return NextResponse.json({
      data: drsrs,
      pagination: {
        currentPage: page,
        totalPages,
        totalCount,
        itemsPerPage: limit,
      },
    });
  } catch (error: any) {
    console.error('Error fetching DRSRs:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch DRSRs' },
      { status: 500 }
    );
  }
}


