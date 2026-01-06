import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { DRSR } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToMongoDB();

    const drsrId = params.id;

    if (!drsrId) {
      return NextResponse.json({ error: 'DRSR ID is required' }, { status: 400 });
    }

    const drsr = await DRSR.findById(drsrId).lean();

    if (!drsr) {
      return NextResponse.json({ error: 'DRSR not found' }, { status: 404 });
    }

    return NextResponse.json({
      data: drsr,
    });
  } catch (error: any) {
    console.error('Error fetching DRSR:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch DRSR' },
      { status: 500 }
    );
  }
}


