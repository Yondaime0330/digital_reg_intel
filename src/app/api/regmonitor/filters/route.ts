import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Regulation } from '@/models';

export async function GET(request: NextRequest) {
  try {
    // Connect to MongoDB
    await connectToMongoDB();

    // Get all unique values for each filter category
    const [riskAreas, sources, agencies, authors, matters] = await Promise.all([
      // Get unique domain values (risk areas)
      Regulation.distinct('domain').exec(),
      // Get unique sources for jurisdiction mapping
      Regulation.distinct('source').exec(),
      // Get unique agencies
      Regulation.distinct('agencies').exec(),
      // Get unique authors (as fallback for agencies)
      Regulation.distinct('authors').exec(),
      // Get unique matter values (urgency)
      Regulation.distinct('matter').exec(),
    ]);

    // Also fetch unique values for 'core' field (true or false)
    const coreValues = await Regulation.distinct('core').exec();

    // Process risk areas (domain field)
    const uniqueRiskAreas = new Set<string>();
    riskAreas.forEach((riskArea: any) => {
      if (Array.isArray(riskArea)) {
        riskArea.forEach((r: string) => {
          if (r && typeof r === 'string') {
            uniqueRiskAreas.add(r.trim());
          }
        });
      } else if (riskArea && typeof riskArea === 'string') {
        uniqueRiskAreas.add(riskArea.trim());
      }
    });

    // Map sources to jurisdictions
    const jurisdictions = new Set<string>();
    sources.forEach((source: string) => {
      if (source === 'Federal Register') {
        jurisdictions.add('US 🇺🇸');
      } else if (source === 'EUR-LEX' || source === 'EUR-lux') {
        jurisdictions.add('EU 🇪🇺');
      } else if (source) {
        jurisdictions.add('Others');
      }
    });

    // Combine agencies and authors, remove nulls and empty values
    const allAgencies = new Set<string>();
    [...agencies, ...authors].forEach((agency: any) => {
      if (Array.isArray(agency)) {
        agency.forEach((a: string) => {
          if (a && a !== 'N/A') {
            allAgencies.add(a);
          }
        });
      } else if (agency && agency !== 'N/A') {
        allAgencies.add(agency);
      }
    });

    // Process urgency levels - map all variations to standard levels
    const urgencyLevels = new Set<string>();
    const urgencyMapping: Record<string, string> = {
      HIGH: 'High',
      MEDIUM: 'Medium',
      MODERATE: 'Medium',
      LOW: 'Low',
    };

    matters.forEach((matter: string) => {
      if (matter) {
        const mapped =
          urgencyMapping[matter.toUpperCase()] ||
          matter.charAt(0).toUpperCase() + matter.slice(1).toLowerCase();
        urgencyLevels.add(mapped);
      }
    });

    // Sort options alphabetically
    const sortedRiskAreas = Array.from(uniqueRiskAreas).sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase())
    );

    const sortedAgencies = Array.from(allAgencies).sort((a, b) =>
      a.toLowerCase().localeCompare(b.toLowerCase())
    );

    // Build filter options object
    const filterOptions = {
      'Risk Area': sortedRiskAreas.slice(0, 50), // Limit to top 50 most common risk areas
      Jurisdiction: Array.from(jurisdictions).sort(),
      Agency: [
        ...sortedAgencies.slice(0, 20), // Top 20 agencies
        'Others', // Always include "Others" option
      ],
      'Sort by Desc': ['Urgency', 'Date'],
      Urgency: Array.from(urgencyLevels).sort((a, b) => {
        // Custom sort for urgency: High, Medium, Low
        const order: Record<string, number> = { High: 1, Medium: 2, Low: 3 };
        return (order[a] || 999) - (order[b] || 999);
      }),
      Status: ['All', 'Unread Only', 'Read Only'],
      Core: coreValues.includes(true) || coreValues.includes(false)
        ? ['Yes', 'No']
        : [],
    };

    // Add counts for each filter option (optional, for better UX)
    const filterOptionsWithCounts = {
      ...filterOptions,
      counts: {
        totalRegulations: await Regulation.countDocuments({}),
        byJurisdiction: {
          'US 🇺🇸': await Regulation.countDocuments({ source: 'Federal Register' }),
          'EU 🇪🇺': await Regulation.countDocuments({ source: { $in: ['EUR-LEX', 'EUR-lux'] } }),
          Others: await Regulation.countDocuments({
            source: { $nin: ['Federal Register', 'EUR-LEX', 'EUR-lux'] },
          }),
        },
        byUrgency: {
          High: await Regulation.countDocuments({ matter: 'HIGH' }),
          Medium: await Regulation.countDocuments({ matter: { $in: ['MEDIUM', 'MODERATE'] } }),
          Low: await Regulation.countDocuments({ matter: 'LOW' }),
        },
        byCore: {
          Yes: await Regulation.countDocuments({ core: true }),
          No: await Regulation.countDocuments({ core: false }),
        },
      },
    };

    return NextResponse.json(filterOptionsWithCounts, { status: 200 });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    return NextResponse.json({ error: 'Failed to fetch filter options' }, { status: 500 });
  }
}
