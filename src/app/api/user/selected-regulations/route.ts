import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Selection } from '@/models';
import mongoose from 'mongoose';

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
    const domain = searchParams.getAll('domain');
    const jurisdiction = searchParams.getAll('jurisdiction');
    const agency = searchParams.getAll('agency');
    const urgency = searchParams.getAll('urgency');
    const sortBy = searchParams.get('sortBy') || 'date';
    const search = searchParams.get('search') || '';

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Build aggregation pipeline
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
      // Unwind the regulation array (since we expect one regulation per selection)
      {
        $unwind: '$regulation',
      },
    ];

    // Add filters to pipeline
    const matchFilters: any = {};

    // Search filter
    if (search) {
      matchFilters['regulation.title'] = { $regex: search, $options: 'i' };
    }

    // Domain filter (keywords)
    if (domain.length > 0) {
      matchFilters['regulation.keywords'] = {
        $in: domain.map((d) => new RegExp(d, 'i')),
      };
    }

    // Jurisdiction filter based on source
    if (jurisdiction.length > 0) {
      const sourceFilters: string[] = [];
      if (jurisdiction.includes('US')) {
        sourceFilters.push('Federal Register');
      }
      if (jurisdiction.includes('EU')) {
        sourceFilters.push('EUR-LEX');
      }
      if (jurisdiction.includes('Others')) {
        sourceFilters.push({ $nin: ['Federal Register', 'EUR-LEX'] } as any);
      }

      if (sourceFilters.length > 0) {
        if (sourceFilters.some((f) => typeof f === 'object')) {
          matchFilters.$or = sourceFilters.map((f) =>
            typeof f === 'object' ? { 'regulation.source': f } : { 'regulation.source': f }
          );
        } else {
          matchFilters['regulation.source'] = { $in: sourceFilters };
        }
      }
    }

    // Agency filter
    if (agency.length > 0) {
      const agencyFilter = agency.filter((a) => a !== 'Others');
      if (agency.includes('Others')) {
        matchFilters.$and = [
          {
            $or: [
              { 'regulation.agencies': { $nin: agencyFilter } },
              { 'regulation.authors': { $nin: agencyFilter } },
            ],
          },
        ];
      } else {
        matchFilters.$or = [
          { 'regulation.agencies': { $in: agencyFilter } },
          { 'regulation.authors': { $in: agencyFilter } },
        ];
      }
    }

    // Urgency filter - handle both MEDIUM and MODERATE
    if (urgency.length > 0) {
      const urgencyFilters = urgency.flatMap((u) => {
        const upper = u.toUpperCase();
        if (upper === 'MEDIUM') {
          return ['MEDIUM', 'MODERATE'];
        }
        return [upper];
      });
      matchFilters['regulation.matter'] = {
        $in: urgencyFilters,
      };
    }

    // Add match stage if we have filters
    if (Object.keys(matchFilters).length > 0) {
      pipeline.push({ $match: matchFilters });
    }

    // Transform the data to match the frontend format
    pipeline.push({
      $project: {
        _id: 0,
        id: { $toString: '$regulation._id' },
        regulation_id: { $toString: '$regulation._id' },
        title: { $ifNull: ['$regulation.title', ''] },
        urgency_label: { $ifNull: ['$regulation.matter', 'Medium'] },
        keywords: { $ifNull: ['$regulation.keywords', []] },
        jurisdiction: {
          $switch: {
            branches: [
              { case: { $eq: ['$regulation.source', 'Federal Register'] }, then: 'US' },
              { case: { $eq: ['$regulation.source', 'EUR-LEX'] }, then: 'EU' },
            ],
            default: 'Others',
          },
        },
        agency: {
          $cond: {
            if: {
              $and: [
                { $isArray: '$regulation.agencies' },
                { $gt: [{ $size: '$regulation.agencies' }, 0] },
              ],
            },
            then: { $arrayElemAt: ['$regulation.agencies', 0] },
            else: {
              $cond: {
                if: {
                  $and: [
                    { $isArray: '$regulation.authors' },
                    { $gt: [{ $size: '$regulation.authors' }, 0] },
                  ],
                },
                then: { $arrayElemAt: ['$regulation.authors', 0] },
                else: 'N/A',
              },
            },
          },
        },
        updated_at: {
          $ifNull: [
            '$regulation.sortDate',
            { $ifNull: ['$regulation.createdAt', new Date().toISOString()] },
          ],
        },
        summary: { $ifNull: ['$regulation.summary', ''] },
        why_this_matters: { $ifNull: ['$regulation.why_this_matters', ''] },
        matter: { $ifNull: ['$regulation.matter', 'MEDIUM'] },
        user_id: userId,
      },
    });

    // Add sort stage
    if (sortBy === 'date') {
      pipeline.push({ $sort: { updated_at: -1 } });
    } else if (sortBy === 'urgency') {
      pipeline.push({
        $addFields: {
          urgency_order: {
            $switch: {
              branches: [
                { case: { $in: ['$matter', ['HIGH']] }, then: 3 },
                { case: { $in: ['$matter', ['MEDIUM', 'MODERATE']] }, then: 2 },
                { case: { $in: ['$matter', ['LOW']] }, then: 1 },
              ],
              default: 0,
            },
          },
        },
      });
      pipeline.push({ $sort: { urgency_order: -1, updated_at: -1 } });
    }

    // Get total count before pagination
    const countPipeline = [...pipeline, { $count: 'total' }];
    const countResult = await Selection.aggregate(countPipeline).exec();
    const totalCount = countResult.length > 0 ? countResult[0].total : 0;

    // Add pagination stages
    pipeline.push({ $skip: (page - 1) * limit });
    pipeline.push({ $limit: limit });

    // Execute the aggregation
    const transformedRegulations = await Selection.aggregate(pipeline).exec();

    return NextResponse.json({
      data: transformedRegulations,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    }, { status: 200 });
  } catch (error) {
    console.error('Error fetching selected regulations:', error);
    return NextResponse.json({ error: 'Failed to fetch selected regulations' }, { status: 500 });
  }
}