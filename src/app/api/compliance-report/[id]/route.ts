import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { ComplianceReport } from '@/models';
import mongoose from 'mongoose';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    // Ensure MongoDB connection is established
    await connectToMongoDB();

    // Double-check the connection is ready
    if (mongoose.connection.readyState !== 1) {
      console.error('MongoDB connection not ready, state:', mongoose.connection.readyState);
      // Try to reconnect
      await connectToMongoDB();
    }

    const { id } = params;

    // Validate the ID format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid report ID format' }, { status: 400 });
    }

    const report = await ComplianceReport.findById(id).lean().exec();

    if (!report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error('Error fetching report:', error);

    // More specific error messages for debugging
    if (error instanceof Error) {
      if (error.message.includes('bufferCommands')) {
        return NextResponse.json(
          { error: 'Database connection error. Please try again.' },
          { status: 503 }
        );
      }
    }

    return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 });
  }
}
