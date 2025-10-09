import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Regulation, Scorecard, Selection } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (!query || query.trim().length < 3) {
      return NextResponse.json({
        success: false,
        message: 'Search query must be at least 3 characters long',
        results: {
          regulations: [],
          scorecards: [],
          selections: [],
          total: 0
        }
      });
    }

    await connectToMongoDB();

    const searchRegex = new RegExp(query.trim(), 'i');
    
    // Search regulations
    const regulations = await Regulation.find({
      $or: [
        { title: searchRegex },
        { summary: searchRegex },
        { keywords: { $in: [searchRegex] } },
        { topic: searchRegex },
        { agencies: { $in: [searchRegex] } },
        { 'fulltext_content': searchRegex },
        { 'document_text': searchRegex }
      ]
    })
    .select('title summary source url document_number celex published_date date_of_document topic matter keywords agencies')
    .sort({ sortDate: -1 })
    .limit(limit)
    .skip(offset);

    // Search scorecards
    const scorecards = await Scorecard.find({
      $or: [
        { 'input.company': searchRegex },
        { 'input.industry_focus': { $in: [searchRegex] } },
        { 'input.jurisdictions': { $in: [searchRegex] } },
        { 'result.risk_summary': searchRegex },
        { 'result.key_regulatory_areas_of_concern.region': searchRegex },
        { 'result.key_regulatory_areas_of_concern.area': searchRegex },
        { 'result.key_regulatory_areas_of_concern.content': searchRegex }
      ]
    })
    .select('input result created_at')
    .sort({ created_at: -1 })
    .limit(limit)
    .skip(offset);

    // Search selections (user-selected regulations)
    const selections = await Selection.aggregate([
      {
        $match: {
          selected: true
        }
      },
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
      {
        $lookup: {
          from: 'regulations',
          localField: 'documentObjectId',
          foreignField: '_id',
          as: 'regulation',
        },
      },
      {
        $unwind: '$regulation',
      },
      {
        $match: {
          $or: [
            { 'regulation.title': searchRegex },
            { 'regulation.summary': searchRegex },
            { 'regulation.keywords': { $in: [searchRegex] } },
            { 'regulation.topic': searchRegex },
            { 'regulation.agencies': { $in: [searchRegex] } },
            { 'regulation.fulltext_content': searchRegex },
            { 'regulation.document_text': searchRegex }
          ]
        }
      },
      {
        $project: {
          _id: 1,
          user: 1,
          selected: 1,
          created_at: 1,
          updated_at: 1,
          regulation: 1
        }
      },
      {
        $sort: { created_at: -1 }
      },
      {
        $limit: limit
      },
      {
        $skip: offset
      }
    ]);

    // Format results
    const formattedRegulations = regulations.map(reg => ({
      id: reg._id.toString(),
      type: 'regulation',
      title: reg.title,
      summary: reg.summary || '',
      source: reg.source,
      url: reg.url || '',
      documentId: reg.document_number || reg.celex || '',
      date: reg.published_date || reg.date_of_document || '',
      topic: reg.topic || '',
      matter: reg.matter || '',
      keywords: reg.keywords || [],
      agencies: reg.agencies || []
    }));

    const formattedScorecards = scorecards.map(scorecard => ({
      id: scorecard._id.toString(),
      type: 'scorecard',
      title: `DigitalReg Scorecard - ${scorecard.input.company || 'Company'}`,
      summary: scorecard.result.risk_summary || '',
      company: scorecard.input.company || '',
      industry: scorecard.input.industry_focus || [],
      jurisdictions: scorecard.input.jurisdictions || [],
      complianceScore: scorecard.result.compliance_score || 0,
      riskLevel: scorecard.result.risk_level || '',
      urgencyLevel: scorecard.result.urgency_level || '',
      date: scorecard.created_at
    }));

    const formattedSelections = selections.map(selection => ({
      id: selection._id.toString(),
      type: 'selection',
      title: selection.regulation.title,
      summary: selection.regulation.summary || '',
      source: selection.regulation.source,
      url: selection.regulation.url || '',
      documentId: selection.regulation.document_number || selection.regulation.celex || '',
      date: selection.regulation.published_date || selection.regulation.date_of_document || '',
      topic: selection.regulation.topic || '',
      matter: selection.regulation.matter || '',
      keywords: selection.regulation.keywords || [],
      agencies: selection.regulation.agencies || [],
      userId: selection.user,
      selectedAt: selection.created_at,
      regulationId: selection.regulation._id.toString()
    }));

    const totalResults = formattedRegulations.length + formattedScorecards.length + formattedSelections.length;

    return NextResponse.json({
      success: true,
      query: query.trim(),
      results: {
        regulations: formattedRegulations,
        scorecards: formattedScorecards,
        selections: formattedSelections,
        total: totalResults
      },
      pagination: {
        limit,
        offset,
        hasMore: totalResults >= limit
      }
    });

  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error',
        results: {
          regulations: [],
          scorecards: [],
          selections: [],
          total: 0
        }
      },
      { status: 500 }
    );
  }
}
