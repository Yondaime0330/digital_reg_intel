import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { ComplianceReport } from '@/models';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
  try {
    // Ensure MongoDB connection is established
    await connectToMongoDB();

    // Double-check the connection is ready
    if (mongoose.connection.readyState !== 1) {
      console.error('MongoDB connection not ready, state:', mongoose.connection.readyState);
      // Try to reconnect
      await connectToMongoDB();
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const companyId = searchParams.get('companyId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Get user's reports
    const query = companyId ? { company_id: companyId } : { user_id: userId };

    const reports = await ComplianceReport.find(query).sort({ created_at: -1 }).lean().exec();

    return NextResponse.json(reports || []);
  } catch (error) {
    console.error('Error fetching reports:', error);

    // More specific error message for debugging
    if (error instanceof Error) {
      if (error.message.includes('bufferCommands')) {
        return NextResponse.json(
          { error: 'Database connection error. Please try again.' },
          { status: 503 }
        );
      }
    }

    return NextResponse.json({ error: 'Failed to fetch reports' }, { status: 500 });
  }
}
