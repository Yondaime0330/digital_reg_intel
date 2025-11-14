import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Regulation, Selection } from '@/models';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Connect to MongoDB
    await connectToMongoDB();

    // Get query params
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    // Get filter params
    const riskArea = searchParams.getAll('riskArea');
    const jurisdiction = searchParams.getAll('jurisdiction');
    const agency = searchParams.getAll('agency');
    const urgency = searchParams.getAll('urgency');
    const status = searchParams.get('status');
    const sortBy = searchParams.get('sortBy') || 'urgency';
    const core = searchParams.getAll('core');
    const q = searchParams.get('q')?.trim();

    // Build filter query
    const filterQuery: any = {};
    // Full-text-like search (requires all words to be present in the document)
    if (q && q.length > 0) {
      // Split query into individual words (trim and filter empty strings)
      const words = q
        .split(/\s+/)
        .map(word => word.trim())
        .filter(word => word.length > 0);
      
      if (words.length > 0) {
        // For each word, create a regex pattern
        const wordPatterns = words.map(word => {
          const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          return new RegExp(escaped, 'i');
        });

        // For each word, create an OR clause that checks all searchable fields
        // This ensures each word appears in at least one field
        const wordConditions = wordPatterns.map(rx => ({
          $or: [
            { title: rx },
            { summary: rx },
            { document_text: rx },
            { fulltext_content: rx },
            { keywords: rx },
            { agencies: rx },
            { authors: rx },
          ],
        }));

        const baseFilter = { ...filterQuery };
        // Reset and combine existing filters with search via $and
        // This ensures ALL words must be present (AND condition)
        for (const key of Object.keys(filterQuery)) delete (filterQuery as any)[key];
        (filterQuery as any).$and = [baseFilter, ...wordConditions];
      }
    }

    // Risk Area filter (domain field)
    if (riskArea.length > 0) {
      filterQuery.domain = {
        $in: riskArea.map((r) => new RegExp(r, 'i')),
      };
    }

    // Jurisdiction filter based on source
    if (jurisdiction.length > 0) {
      const sourceFilters: string[] = [];
      if (jurisdiction.includes('US 🇺🇸')) {
        sourceFilters.push('Federal Register');
      }
      if (jurisdiction.includes('EU 🇪🇺')) {
        sourceFilters.push('EUR-LEX');
      }
      if (jurisdiction.includes('Others')) {
        sourceFilters.push({ $nin: ['Federal Register', 'EUR-LEX'] } as any);
      }

      if (sourceFilters.length > 0) {
        if (sourceFilters.some((f) => typeof f === 'object')) {
          // Handle "Others" case
          filterQuery.$or = sourceFilters.map((f) =>
            typeof f === 'object' ? { source: f } : { source: f }
          );
        } else {
          filterQuery.source = { $in: sourceFilters };
        }
      }
    }

    // Agency filter
    if (agency.length > 0) {
      const agencyFilter = agency.filter((a) => a !== 'Others');
      if (agency.includes('Others')) {
        // Include documents where agencies/authors don't match the specified ones
        filterQuery.$and = [
          {
            $or: [{ agencies: { $nin: agencyFilter } }, { authors: { $nin: agencyFilter } }],
          },
        ];
      } else {
        filterQuery.$or = [{ agencies: { $in: agencyFilter } }, { authors: { $in: agencyFilter } }];
      }
    }

    // Urgency filter - handle both MEDIUM and MODERATE
    if (urgency.length > 0) {
      const urgencyFilters = urgency.flatMap((u) => {
        const upper = u.toUpperCase();
        // Map "Medium" to both "MEDIUM" and "MODERATE" in the database
        if (upper === 'MEDIUM') {
          return ['MEDIUM', 'MODERATE'];
        }
        return [upper];
      });
      filterQuery.matter = {
        $in: urgencyFilters,
      };
    }

    // Core filter
    if (core.length > 0) {
      const coreBools = core.map((c) => c === 'Yes');
      filterQuery.core = { $in: coreBools };
    }

    // Get total count for pagination
    const totalCount = await Regulation.countDocuments(filterQuery as any);

    // Sort configuration
    let sortConfig: any = {};
    if (sortBy === 'date') {
      sortConfig = { sortDate: -1 };
    } else {
      // Default to urgency sort (post transformation), but keep a stable date sort
      sortConfig = { sortDate: -1 };
    }

    // Calculate skip for pagination
    const skip = (page - 1) * limit;

    // Fetch paginated regulations
    const regulations = await Regulation.find(filterQuery)
      .sort(sortConfig)
      .skip(skip)
      .limit(limit)
      .lean()
      .exec();

    // Fetch user's selections if userId is provided
    let selectedDocIds = new Set<string>();
    let readDocIds = new Set<string>();

    if (userId) {
      const selections = await Selection.find({
        user: userId,
        selected: true,
      })
        .lean()
        .exec();

      selectedDocIds = new Set(selections.map((s) => s.document));

      // Note: We'll need to implement read status tracking separately
      // For now, using selections as a proxy
    }

    // Transform data for frontend
    let transformed = regulations.map((reg: any) => ({
      id: reg._id.toString(),
      title: reg.title,
      summary: reg.summary || null,
      urgency_label: reg.matter || 'Medium',
      jurisdiction:
        reg.source === 'Federal Register' ? 'US 🇺🇸' : reg.source === 'EUR-LEX' ? 'EU 🇪🇺' : 'Others',
      jurisdictionFlag:
        reg.source === 'Federal Register' ? '🇺🇸' : reg.source === 'EUR-LEX' ? '🇪🇺' : '',
      // Return all agencies as an array
      agencies:
        Array.isArray(reg.agencies) && reg.agencies.length > 0
          ? reg.agencies
          : Array.isArray(reg.authors) && reg.authors.length > 0
            ? reg.authors
            : ['N/A'],
      // Keep agency for backward compatibility (first agency only)
      agency:
        Array.isArray(reg.agencies) && reg.agencies.length > 0
          ? reg.agencies[0]
          : Array.isArray(reg.authors) && reg.authors.length > 0
            ? reg.authors[0]
            : 'N/A',
      tags: reg.keywords || [],
      why_this_matters: reg.why_this_matters || null,
      updated_at: reg.sortDate || reg.createdAt || new Date().toISOString(),
      urgency_score: reg.matter === 'HIGH' ? 3 : reg.matter === 'MEDIUM' ? 2 : 1,
      matter: reg.matter || 'MEDIUM',
      source: reg.source,
      keywords: reg.keywords || [],
      // Add selected field based on user's selections
      selected: selectedDocIds.has(reg._id.toString()),
      read: false, // Will be handled by separate API
    }));

    // Apply urgency sort if needed (post-transformation)
    if (sortBy === 'urgency') {
      const urgencyOrder: Record<string, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };
      transformed.sort((a, b) => {
        const aOrder = urgencyOrder[a.matter] || 0;
        const bOrder = urgencyOrder[b.matter] || 0;
        return bOrder - aOrder;
      });
    }

    // Apply status filter (after fetching, for read/unread status)
    // Note: This is handled client-side for now since we fetch read status separately

    return NextResponse.json(
      {
        data: transformed,
        pagination: {
          page,
          limit,
          totalCount,
          totalPages: Math.ceil(totalCount / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching regulations:', error);
    return NextResponse.json({ error: 'Failed to fetch regulations' }, { status: 500 });
  }
}
