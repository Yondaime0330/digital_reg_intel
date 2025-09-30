import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Regulation } from '@/models';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectToMongoDB();

    const { id } = params;

    const regulation = await Regulation.findById(id).lean().exec();

    if (!regulation) {
      return NextResponse.json({ error: 'Regulation not found' }, { status: 404 });
    }

    // Transform data for frontend
    const reg: any = regulation;
    const transformed = {
      id: reg._id.toString(),
      ...reg,
      summary: reg.summary || null,
      urgency_label: reg.matter || 'Medium',
      jurisdiction:
        reg.source === 'Federal Register' ? 'US' : reg.source === 'EUR-LEX' ? 'EU' : 'Others',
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
      keywords: reg.keywords || [],
    };

    return NextResponse.json(transformed, { status: 200 });
  } catch (error) {
    console.error('Error fetching regulation:', error);
    return NextResponse.json({ error: 'Failed to fetch regulation' }, { status: 500 });
  }
}
