import { NextRequest, NextResponse } from 'next/server';

const EXTERNAL_API_BASE = 'https://api.digitalregintel.com/api/v1';

// Force dynamic rendering
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const daysBack = searchParams.get('days_back') || '30';
    
    // Forward the request to the external API
    const response = await fetch(`${EXTERNAL_API_BASE}/scrapped-dates?days_back=${daysBack}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`External API responded with status: ${response.status}`);
    }

    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching scrapped dates:', error);
    return NextResponse.json(
      { error: 'Failed to fetch scrapped dates' },
      { status: 500 }
    );
  }
}
