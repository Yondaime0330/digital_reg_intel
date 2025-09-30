// utils/regintelx-utils.ts
import { connectToMongoDB } from './mongodb';
import { Regulation } from '@/models';

export async function getDocsForUser({
  domains = [],
  jurisdictions = [],
  agencies = [],
}: {
  domains: string[];
  jurisdictions: string[];
  agencies?: string[];
}) {
  await connectToMongoDB();

  const lastMonday = getLastMonday();

  // Build query
  const query: any = {
    sortDate: { $gte: lastMonday },
  };

  // Add filters
  const orConditions: any[] = [];

  if (domains.length > 0) {
    orConditions.push({ search_domain: { $in: domains } });
    orConditions.push({ domains: { $in: domains } });
  }

  if (jurisdictions.length > 0) {
    const mappedJurisdictions = jurisdictions.map((j) => {
      if (j === 'US') return 'Federal Register';
      if (j === 'EU') return 'EUR-LEX';
      return j;
    });
    orConditions.push({ source: { $in: mappedJurisdictions } });
  }

  if (agencies && agencies.length > 0) {
    orConditions.push({ agencies: { $in: agencies } });
    orConditions.push({ authors: { $in: agencies } });
  }

  if (orConditions.length > 0) {
    query.$or = orConditions;
  }

  try {
    const data = await Regulation.find(query).sort({ sortDate: -1 }).limit(5).lean().exec();

    return data;
  } catch (error) {
    console.error('[getDocsForUser] MongoDB error:', error);
    return [];
  }
}

export async function getRegIntelXHighlight(userId: string, excludeDocIds: string[] = []) {
  await connectToMongoDB();

  const lastMonday = getLastMonday();

  const query: any = {
    sortDate: { $gte: lastMonday },
    search_domain: { $in: ['AI', 'Blockchain', 'Crypto', 'DeFi'] },
  };

  if (excludeDocIds.length > 0) {
    query._id = { $nin: excludeDocIds };
  }

  try {
    const data = await Regulation.find(query).sort({ matter: -1 }).limit(1).lean().exec();

    if (!data || data.length === 0) {
      console.warn('[getRegIntelXHighlight] No highlight found or MongoDB error');
      return null;
    }

    const doc: any = data[0];

    return {
      title: `📌 RegIntelX Highlights: ${doc.title}`,
      summary: `
**What happened:** ${doc.summary}

**Why it matters:** ${doc.keywords?.join(', ') || 'Key industry shift'}

**Operator takeaway:** ${doc.why_this_matters || 'Monitor evolving compliance demands across jurisdictions.'}
    `,
    };
  } catch (error) {
    console.warn('[getRegIntelXHighlight] Error:', error);
    return null;
  }
}

function getLastMonday(): Date {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Sunday is 0
  return new Date(now.setDate(diff));
}
