import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { User, ComplianceReport } from '@/models';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { userId, company_id, responses } = await request.json();

    if (!userId || !company_id || !responses || !Array.isArray(responses)) {
      return NextResponse.json({ error: 'Missing or invalid required fields' }, { status: 400 });
    }

    // 1. Check if user exists
    const userProfile = await User.findById(userId).lean().exec();

    if (!userProfile) {
      return NextResponse.json(
        { error: 'Invalid userId: user not found in profiles' },
        { status: 400 }
      );
    }

    // 2. Get last assessment
    const lastAssessment = await ComplianceReport.findOne({ user_id: userId })
      .sort({ created_at: -1 })
      .lean()
      .exec();

    // 3. Format lastAssessment
    let formattedLastAssessment = null;
    if (lastAssessment) {
      formattedLastAssessment = {
        inferred_industry: lastAssessment.inferred_industry,
        inferred_region: lastAssessment.inferred_region,
        compliance_score: lastAssessment.compliance_score,
        risk_summary: lastAssessment.risk_summary,
        regulatory_focus: lastAssessment.regulatory_focus,
        call_to_action: lastAssessment.call_to_action,
        urgency_level: lastAssessment.urgency_level,
        whats_new_since_last: lastAssessment.whats_new_since_last,
        created_at: lastAssessment.created_at,
      };
    }

    // 4. Call external API
    let externalData = null;
    try {
      const externalResponse = await fetch('https://api.digitalregintel.com/api/v1/scorecard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          company_id,
          responses,
          lastAssessment: formattedLastAssessment,
        }),
      });

      if (!externalResponse.ok) {
        console.error('External API error:', externalResponse.statusText);
      } else {
        externalData = await externalResponse.json();
      }
    } catch (fetchErr) {
      console.error('External fetch error:', fetchErr);
      return NextResponse.json(
        { error: 'External API call failed', lastAssessment: formattedLastAssessment },
        { status: 500 }
      );
    }

    // 5. Map answers for DB
    const answersMap: Record<string, string> = {};
    responses.forEach((r: any) => {
      answersMap[r.questionId] = r.answer;
    });

    // 6. Insert into DB
    const newReport = new ComplianceReport({
      user_id: userId,
      company_id,
      answers: answersMap,
      inferred_industry: externalData?.inferred_industry || null,
      inferred_region: externalData?.inferred_region || [],
      compliance_score: externalData?.compliance_score || 0,
      risk_summary: externalData?.risk_summary || '',
      regulatory_focus: externalData?.regulatory_focus || [],
      call_to_action: externalData?.call_to_action || '',
      urgency_level: externalData?.urgency_level || 'Pending',
      whats_new_since_last: externalData?.whats_new_since_last || null,
    });

    await newReport.save();

    // 7. Final response
    return NextResponse.json({
      message: 'Assessment submitted successfully',
      data: externalData,
      lastAssessment: formattedLastAssessment,
    });
  } catch (err) {
    console.error('Error during /api/submit-assessment:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
