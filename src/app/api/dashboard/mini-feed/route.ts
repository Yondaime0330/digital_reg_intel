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
    const filters = searchParams.get('filters'); // Comma-separated filter values

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Parse filters
    const activeFilters = filters ? filters.split(',') : [];

    // Get user's alert preferences and metadata
    const [alertPreferences, userMetadata] = await Promise.all([
      AlertPreference.findOne({ user_id: userId }).lean().exec(),
      UserMetadata.findOne({ user_id: userId }).lean().exec()
    ]);


    // Build filter query based on user preferences and active filters
    const filterQuery: any = {};

    // Filter by date - only show changes since last login
    // if (lastLoginDate) {
    //   filterQuery.sortDate = { $gte: new Date(lastLoginDate) };
    // } else {
    //   // Default to last 7 days if no last login date provided
    //   const sevenDaysAgo = new Date();
    //   sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    //   filterQuery.sortDate = { $gte: sevenDaysAgo };
    // }

    // Apply active filter chips
    if (activeFilters.length > 0) {
      const jurisdictionFilters: string[] = [];
      const categoryFilters: any[] = [];

      activeFilters.forEach(filter => {
        switch (filter) {
          case 'U.S.':
            jurisdictionFilters.push('Federal Register');
            break;
          case 'EU':
            jurisdictionFilters.push('EUR-LEX');
            break;
          case 'AI':
            categoryFilters.push({ keywords: { $regex: /artificial intelligence|ai|machine learning|ml/i } });
            break;
          case 'Crypto':
            categoryFilters.push({ keywords: { $regex: /cryptocurrency|crypto|bitcoin|ethereum|blockchain/i } });
            break;
          case 'DeFi':
            categoryFilters.push({ keywords: { $regex: /defi|decentralized finance|dapp|smart contract/i } });
            break;
        }
      });

      if (jurisdictionFilters.length > 0) {
        filterQuery.source = { $in: jurisdictionFilters };
      }
console.log(categoryFilters, "cate")
      if (categoryFilters.length > 0) {
        filterQuery.$or = categoryFilters;
      }
      console.log(filterQuery, "filterQuery")
    }
    // Apply user preference filters
    // if (alertPreferences) {
    //   // Filter by preferred domains/keywords
    //   if (alertPreferences.preferred_domains && alertPreferences.preferred_domains.length > 0) {
    //     console.log('Filtering by domains:', alertPreferences.preferred_domains);
    //     const keywordFilters = alertPreferences.preferred_domains.map((domain) => ({
    //       keywords: { $regex: domain, $options: 'i' }
    //     }));

    //     const keywordFilter = { $or: keywordFilters };

    //     if (filterQuery.$or) {
    //       filterQuery.$and = [
    //         { $or: filterQuery.$or },
    //         keywordFilter
    //       ];
    //       delete filterQuery.$or;
    //     } else {
    //       Object.assign(filterQuery, keywordFilter);
    //     }
    //   }

    //   // Filter by preferred jurisdictions
    //   if (alertPreferences.preferred_jurisdictions && alertPreferences.preferred_jurisdictions.length > 0) {
    //     console.log('Filtering by jurisdictions:', alertPreferences.preferred_jurisdictions);
    //     const sourceFilters: string[] = [];
    //     if (alertPreferences.preferred_jurisdictions.includes('us_federal')) {
    //       sourceFilters.push('Federal Register');
    //     }
    //     if (alertPreferences.preferred_jurisdictions.includes('eu_wide')) {
    //       sourceFilters.push('EUR-LEX');
    //     }
    //     if (sourceFilters.length > 0) {
    //       if (filterQuery.source) {
    //         const existingSources = Array.isArray(filterQuery.source.$in) ? filterQuery.source.$in : [];
    //         const combinedSources = [...existingSources, ...sourceFilters];
    //         const uniqueSources = combinedSources.filter((value, index, self) => self.indexOf(value) === index);
    //         filterQuery.source = { $in: uniqueSources };
    //       } else {
    //         filterQuery.source = { $in: sourceFilters };
    //       }
    //     }
    //   }

    //   // Filter by preferred agencies
    //   // if (alertPreferences.preferred_agencies && alertPreferences.preferred_agencies.length > 0) {
    //   //   console.log('Filtering by agencies:', alertPreferences.preferred_agencies);
    //   //   const agencyFilter = {
    //   //     $or: [
    //   //       { agencies: { $in: alertPreferences.preferred_agencies } },
    //   //       { authors: { $in: alertPreferences.preferred_agencies } }
    //   //     ]
    //   //   };

    //   //   if (filterQuery.$and) {
    //   //     filterQuery.$and.push(agencyFilter);
    //   //   } else if (filterQuery.$or) {
    //   //     filterQuery.$and = [
    //   //       { $or: filterQuery.$or },
    //   //       agencyFilter
    //   //     ];
    //   //     delete filterQuery.$or;
    //   //   } else {
    //   //     Object.assign(filterQuery, agencyFilter);
    //   //   }
    //   // }

    //   // if (alertPreferences.risk_level) {
    //   //   console.log('Filtering by risk level:', alertPreferences.risk_level);
    //   //   const riskLevel = alertPreferences.risk_level.toUpperCase();
    //   //   if (riskLevel === 'HIGH') {
    //   //     filterQuery.matter = { $in: ['HIGH'] };
    //   //   } else if (riskLevel === 'MEDIUM') {
    //   //     filterQuery.matter = { $in: ['HIGH', 'MEDIUM'] };
    //   //   }
    //   // }
    // }

    // Apply user metadata filters
    // if (userMetadata) {
    //    if (userMetadata.focus_domains && userMetadata.focus_domains.length > 0) {
    //      console.log('Filtering by user metadata focus domains:', userMetadata.focus_domains);
    //      const domainFilters = userMetadata.focus_domains.map((domain) => ({
    //        keywords: { $regex: domain, $options: 'i' }
    //      }));
         
    //      const domainFilter = { $or: domainFilters };

    //      if (filterQuery.$or) {
    //        filterQuery.$and = [
    //          { $or: filterQuery.$or },
    //          domainFilter
    //        ];
    //        delete filterQuery.$or;
    //      } else if (filterQuery.$and) {
    //        filterQuery.$and.push(domainFilter);
    //      } else {
    //        Object.assign(filterQuery, domainFilter);
    //      }
    //    }

    //    if (userMetadata.jurisdictions && userMetadata.jurisdictions.length > 0) {
    //      console.log('Filtering by user metadata jurisdictions:', userMetadata.jurisdictions);
    //      const sourceFilters: string[] = [];
    //      if (userMetadata.jurisdictions.includes('U.S. Federal') || userMetadata.jurisdictions.includes('US')) {
    //        sourceFilters.push('Federal Register');
    //      }
    //      if (userMetadata.jurisdictions.includes('EU')) {
    //        sourceFilters.push('EUR-LEX');
    //      }
    //      if (sourceFilters.length > 0) {
    //        if (filterQuery.source) {
    //          const existingSources = Array.isArray(filterQuery.source.$in) ? filterQuery.source.$in : [];
    //          const combinedSources = [...existingSources, ...sourceFilters];
    //          const uniqueSources = combinedSources.filter((value, index, self) => self.indexOf(value) === index);
    //          filterQuery.source = { $in: uniqueSources };
    //        } else {
    //          filterQuery.source = { $in: sourceFilters };
    //        }
    //      }
    //    }
    // }
    
    // Fetch regulations with the applied filters
    const regulations = await Regulation.find(filterQuery)
      .sort({ sortDate: -1, matter: -1 }) // Sort by date (newest first) and then by urgency
      .limit(7) // Limit to 7 most relevant changes for mini feed
      .lean()
      .exec();

    // Transform data for frontend
    const transformed = regulations.map((reg: any) => {
      // Determine region based on source
      let region = 'Global';
      if (reg.source === 'Federal Register') {
        region = 'U.S.';
      } else if (reg.source === 'EUR-LEX') {
        region = 'EU';
      }

      return {
        id: reg._id.toString(),
        title: reg.title,
        region,
        category: reg.keywords || [],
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
        url: reg.url || null,
        isNew: lastLoginDate ? new Date(reg.sortDate || reg.createdAt) > new Date(lastLoginDate) : true
      };
    });

    return NextResponse.json({
      updates: transformed,
      total: transformed.length,
      filters: activeFilters
    });

  } catch (error) {
    console.error('Error fetching mini feed:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
