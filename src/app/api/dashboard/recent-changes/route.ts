import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Regulation, AlertPreference, UserMetadata } from '@/models';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const lastLoginDate = searchParams.get('lastLoginDate');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Get user's alert preferences and metadata
    const [alertPreferences, userMetadata] = await Promise.all([
      AlertPreference.findOne({ user_id: userId }).lean().exec(),
      UserMetadata.findOne({ user_id: userId }).lean().exec()
    ]);
    // Build filter query based on user preferences
    const filterQuery: any = {};

    // Filter by date - only show changes since last login
    // if (lastLoginDate) {
    //   filterQuery.sortDate = { $gte: new Date(lastLoginDate) };
    // } else {
      // Default to last 7 days if no last login date provided
      // const sevenDaysAgo = new Date();
      // sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      // filterQuery.sortDate = { $gte: sevenDaysAgo };
    // }

    // Apply user preference filters
    if (alertPreferences) {
      // Filter by preferred domains/keywords
      if (alertPreferences.preferred_domains && alertPreferences.preferred_domains.length > 0) {
        filterQuery.keywords = {
          $in: alertPreferences.preferred_domains.map((domain) => new RegExp(domain, 'i'))
        };
      }

      // Filter by preferred jurisdictions
      if (alertPreferences.preferred_jurisdictions && alertPreferences.preferred_jurisdictions.length > 0) {
        const sourceFilters: string[] = [];
        if (alertPreferences.preferred_jurisdictions.includes('US')) {
          sourceFilters.push('Federal Register');
        }
        if (alertPreferences.preferred_jurisdictions.includes('EU')) {
          sourceFilters.push('EUR-LEX');
        }
        if (sourceFilters.length > 0) {
          filterQuery.source = { $in: sourceFilters };
        }
      }

      // Filter by preferred agencies
      if (alertPreferences.preferred_agencies && alertPreferences.preferred_agencies.length > 0) {
        filterQuery.$or = [
          { agencies: { $in: alertPreferences.preferred_agencies } },
          { authors: { $in: alertPreferences.preferred_agencies } }
        ];
      }

      // Filter by risk level
      if (alertPreferences.risk_level) {
        const riskLevel = alertPreferences.risk_level.toUpperCase();
        if (riskLevel === 'HIGH') {
          filterQuery.matter = { $in: ['HIGH'] };
        } else if (riskLevel === 'MEDIUM') {
          filterQuery.matter = { $in: ['HIGH', 'MEDIUM'] };
        }
      }
    }

    // Apply user metadata filters
    if (userMetadata) {
      // Filter by focus domains
      if (userMetadata.focus_domains && userMetadata.focus_domains.length > 0) {
        if (filterQuery.keywords) {
          // Combine with existing keywords filter
          filterQuery.$and = [
            { keywords: filterQuery.keywords },
            { keywords: { $in: userMetadata.focus_domains.map((domain) => new RegExp(domain, 'i')) } }
          ];
          delete filterQuery.keywords;
        } else {
          filterQuery.keywords = {
            $in: userMetadata.focus_domains.map((domain) => new RegExp(domain, 'i'))
          };
        }
      }

      // Filter by jurisdictions
      if (userMetadata.jurisdictions && userMetadata.jurisdictions.length > 0) {
        const sourceFilters: string[] = [];
        if (userMetadata.jurisdictions.includes('US')) {
          sourceFilters.push('Federal Register');
        }
        if (userMetadata.jurisdictions.includes('EU')) {
          sourceFilters.push('EUR-LEX');
        }
        if (sourceFilters.length > 0) {
          if (filterQuery.source) {
            filterQuery.$and = [
              { source: filterQuery.source },
              { source: { $in: sourceFilters } }
            ];
            delete filterQuery.source;
          } else {
            filterQuery.source = { $in: sourceFilters };
          }
        }
      }
    }

    // Fetch regulations with the applied filters
    const regulations = await Regulation.find()
      .sort({ sortDate: -1, matter: -1 }) // Sort by date (newest first) and then by urgency
      .limit(2) // Limit to 3 most relevant changes
      .lean()
      .exec();

    // Transform data for frontend
    const transformed = regulations.map((reg: any) => ({
      id: reg._id.toString(),
      title: reg.title,
      severity: reg.matter === 'HIGH' ? 'High' : reg.matter === 'MEDIUM' ? 'Medium' : 'Low',
      impact: reg.why_this_matters || reg.summary || 'Regulatory update affecting your industry',
      effectiveDate: reg.effective_date || reg.date_of_effect || null,
      source: reg.source,
      agencies: Array.isArray(reg.agencies) && reg.agencies.length > 0
        ? reg.agencies
        : Array.isArray(reg.authors) && reg.authors.length > 0
          ? reg.authors
          : ['N/A'],
      keywords: reg.keywords || [],
      updated_at: reg.sortDate || reg.createdAt || new Date().toISOString(),
      url: reg.url || null
    }));

    return NextResponse.json({
      changes: transformed,
      total: transformed.length
    });

  } catch (error) {
    console.error('Error fetching recent changes:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
