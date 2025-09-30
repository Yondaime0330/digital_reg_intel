import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Selection } from '@/models';
import mongoose from 'mongoose';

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

    // Use aggregation pipeline to fetch and transform data in a single query
    const transformedRegulations = await Selection.aggregate([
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
      // Transform the data to match the frontend format
      {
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
          user_id: userId,
        },
      },
    ]).exec();

    return NextResponse.json(transformedRegulations);
  } catch (error) {
    console.error('Error fetching selected regulations:', error);
    return NextResponse.json({ error: 'Failed to fetch selected regulations' }, { status: 500 });
  }
}
