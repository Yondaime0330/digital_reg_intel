import { NextRequest, NextResponse } from 'next/server';
import { ScheduleUpdateResponse } from '@/types/schedule-update';

export async function GET(request: NextRequest) {
  try {
    // Call the external DigitalReg API
    const response = await fetch('https://api.digitalregintel.com/api/v1/schedule-update', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`External API responded with status: ${response.status}`);
    }

    const data: ScheduleUpdateResponse = await response.json();

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error calling schedule-update API:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch schedule update data',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Call the external DigitalReg API
    const response = await fetch('https://api.digitalregintel.com/api/v1/schedule-update', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`External API responded with status: ${response.status}`);
    }

    const data: ScheduleUpdateResponse = await response.json();

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error('Error calling schedule-update API:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch schedule update data',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
