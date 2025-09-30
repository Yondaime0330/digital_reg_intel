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

    console.log('Fetching selected scorecards for user:', userId);

    // Fetch selected scorecards from the external API with user ID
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
      // Return empty array instead of error to allow the UI to function
      return NextResponse.json([]);
    }

    const result = await response.json();
    console.log('External API response:', JSON.stringify(result));

    // Handle the API response format
    let selectedDocs: any[] = [];

    // The API returns data as an array directly
    if (result.status === 'success' && result.data) {
      selectedDocs = Array.isArray(result.data) ? result.data : [];
    }

    // Now we need to fetch our regulations to match these documents
    // The selected docs have either celex or document_number that we need to match
    const regulationsResponse = await fetch(`${request.nextUrl.origin}/api/regmonitor`);
    let allRegulations = [];

    if (regulationsResponse.ok) {
      allRegulations = await regulationsResponse.json();
    }

    // Match selected documents with regulation IDs using _id
    const selectedIds: string[] = [];

    for (const doc of selectedDocs) {
      // Simply match by _id field
      if (doc._id) {
        const matchingRegulation = allRegulations.find((reg: any) => reg.id === doc._id);

        if (matchingRegulation) {
          selectedIds.push(matchingRegulation.id);
        } else {
          // If no exact match found, still include the _id as it might be a valid regulation ID
          selectedIds.push(doc._id);
        }
      }
    }

    console.log('Matched selected IDs:', selectedIds);
    return NextResponse.json(selectedIds);
  } catch (error) {
    console.error('Error fetching selected scorecards:', error);
    // Return empty array instead of error to allow the UI to function
    return NextResponse.json([]);
  }
}
