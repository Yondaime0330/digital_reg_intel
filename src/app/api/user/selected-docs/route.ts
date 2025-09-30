import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    // Get user ID from query params
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      console.log('No user ID provided, returning empty array');
      return NextResponse.json([]);
    }

    console.log('Fetching selected docs for user:', userId);

    // Fetch selected documents from the external API
    const response = await fetch(
      `https://api.digitalregintel.com/api/v1/selected-docs?user=${userId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-cache',
      }
    );

    if (!response.ok) {
      console.error('Failed to fetch from external API:', response.status, response.statusText);
      return NextResponse.json([]);
    }

    const result = await response.json();
    console.log('External API response:', JSON.stringify(result));

    // Handle the API response format
    let selectedDocs: any[] = [];

    if (result.status === 'success' && result.data) {
      selectedDocs = Array.isArray(result.data) ? result.data : [];
    } else if (Array.isArray(result)) {
      selectedDocs = result;
    }

    // Return the documents directly
    return NextResponse.json(selectedDocs);
  } catch (error) {
    console.error('Error fetching selected docs:', error);
    return NextResponse.json([]);
  }
}
