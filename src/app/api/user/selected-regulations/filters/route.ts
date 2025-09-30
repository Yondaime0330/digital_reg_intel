import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Selection } from '@/models';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Connect to MongoDB
    await connectToMongoDB();

    // Get userId from query params
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Use aggregation to get unique values from selected regulations only
    const pipeline: any[] = [
      // Match selected documents for the user
      {
        $match: {
          user: userId,
          selected: true,
        },
      },
      // Convert document string to ObjectId for proper join
      {
        $addFields: {
          documentObjectId: {
            $convert: {
              input: '$document',
              to: 'objectId',
              onError: null,
            },
          },
        },
      },
      // Join with regulations collection
      {
        $lookup: {
          from: 'regulations',
          localField: 'documentObjectId',
          foreignField: '_id',
          as: 'regulation',
        },
      },
      // Unwind the regulation array
      {
        $unwind: '$regulation',
      },
      // Group to get unique values
      {
        $group: {
          _id: null,
          keywords: { $addToSet: '$regulation.keywords' },
          sources: { $addToSet: '$regulation.source' },
          agencies: { $addToSet: '$regulation.agencies' },
          authors: { $addToSet: '$regulation.authors' },
          matters: { $addToSet: '$regulation.matter' },
        },
      },
    ];

    const result = await Selection.aggregate(pipeline).exec();

    if (result.length === 0) {
      // No selected regulations, return empty filters
      return NextResponse.json({
        Domain: [],
        Jurisdiction: [],
        Agency: [],
        Urgency: [],
        'Sort by': ['Date', 'Urgency'],
        counts: {
          totalSelected: 0,
          byJurisdiction: {},
          byUrgency: {},
        },
      });
    }

    const data = result[0];

    // Process domains/keywords
    const uniqueDomains = new Set<string>();
    data.keywords.forEach((keywordSet: any) => {
      if (Array.isArray(keywordSet)) {
        keywordSet.forEach((k: string) => {
          if (k && typeof k === 'string') {
            uniqueDomains.add(k.trim());
          }
        });
      } else if (keywordSet && typeof keywordSet === 'string') {
        uniqueDomains.add(keywordSet.trim());
      }
    });

    // Map sources to jurisdictions
    const jurisdictions = new Set<string>();
    data.sources.forEach((source: string) => {
      if (source === 'Federal Register') {
        jurisdictions.add('US');
      } else if (source === 'EUR-LEX' || source === 'EUR-lux') {
        jurisdictions.add('EU');
      } else if (source) {
        jurisdictions.add('Others');
      }
    });

    // Combine agencies and authors
    const allAgencies = new Set<string>();
    [...(data.agencies || []), ...(data.authors || [])].forEach((agencySet: any) => {
      if (Array.isArray(agencySet)) {
        agencySet.forEach((a: string) => {
          if (a && a !== 'N/A') {
            allAgencies.add(a);
          }
        });
      } else if (agencySet && agencySet !== 'N/A') {
        allAgencies.add(agencySet);
      }
    });

    // Process urgency levels with mapping
    const urgencyLevels = new Set<string>();
    const urgencyMapping: Record<string, string> = {
      HIGH: 'High',
      MEDIUM: 'Medium',
      MODERATE: 'Medium',
      LOW: 'Low',
    };

    data.matters.forEach((matter: string) => {
      if (matter) {
        const mapped =
          urgencyMapping[matter.toUpperCase()] ||
          matter.charAt(0).toUpperCase() + matter.slice(1).toLowerCase();
        urgencyLevels.add(mapped);
      }
    });

    // Sort options
    const sortedDomains = Array.from(uniqueDomains).sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase())
    );

    const sortedAgencies = Array.from(allAgencies).sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase())
    );

    // Get counts for better UX
    const totalSelected = await Selection.countDocuments({
      user: userId,
      selected: true,
    });

    // Build filter options
    const filterOptions = {
      Domain: sortedDomains.slice(0, 30), // Limit to top 30 domains
      Jurisdiction: Array.from(jurisdictions).sort(),
      Agency: [
        ...sortedAgencies.slice(0, 15), // Top 15 agencies
        'Others', // Always include "Others" option
      ],
      Urgency: Array.from(urgencyLevels).sort((a, b) => {
        const order: Record<string, number> = { High: 1, Medium: 2, Low: 3 };
        return (order[a] || 999) - (order[b] || 999);
      }),
      'Sort by': ['Date', 'Urgency'],
      counts: {
        totalSelected,
      },
    };

    return NextResponse.json(filterOptions, { status: 200 });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    return NextResponse.json({ error: 'Failed to fetch filter options' }, { status: 500 });
  }
}
