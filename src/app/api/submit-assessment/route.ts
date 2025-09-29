import { supabase } from "@/lib/supabaseClient";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const { userId, company_id, responses } = await request.json();

        if (!userId || !company_id || !responses || !Array.isArray(responses)) {
            return NextResponse.json({ error: 'Missing or invalid required fields' }, { status: 400 });
        }

        // 1. Check if user exists
        const { data: userProfile, error: userError } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', userId)
            .single();

        if (userError || !userProfile) {
            return NextResponse.json({ error: 'Invalid userId: user not found in profiles' }, { status: 400 });
        }

        // 2. Get last assessment
        const { data: lastAssessment, error: fetchError } = await supabase
            .from('compliance_reports')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
            .limit(1)
            .single();

        if (fetchError && fetchError.code !== 'PGRST116') {
            console.error('Error fetching last assessment:', fetchError);
        }

        // 3. Format lastAssessment
        let formattedLastAssessment = null;
        if (lastAssessment) {
            formattedLastAssessment = {
                assessmentId: lastAssessment.id,
                timestamp: lastAssessment.created_at,
                inferredIndustry: lastAssessment.inferred_industry,
                inferredRegion: lastAssessment.inferred_region,
                complianceScore: lastAssessment.compliance_score,
                riskSummary: lastAssessment.risk_summary,
                regulatoryFocus: lastAssessment.regulatory_focus,
                callToAction: lastAssessment.call_to_action,
                urgencyLevel: lastAssessment.urgency_level,
                whats_new_since_last: lastAssessment,

            };
        }

        // 4. Send to external API
        const requestData = {
            userId,
            company_id,
            responses: responses.map((r: any) => ({
                questionId: r.questionId,
                subtitle: r.subtitle,
                answer: r.answer,
            })),
            lastAssessment: formattedLastAssessment,
        };

        const externalRes = await fetch('https://digitalregintel.com/chat/submit-assessment/ans/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestData),
        });

        const externalText = await externalRes.text();

        if (!externalRes.ok) {
            console.error('External API Error:', externalText);
            return NextResponse.json({
                error: 'External API Error',
                details: externalText,
                lastAssessment: formattedLastAssessment,
            }, { status: 500 });
        }

        let externalData;
        try {
            externalData = JSON.parse(externalText);
        } catch (err) {
            return NextResponse.json({ error: 'Failed to parse external API response', lastAssessment: formattedLastAssessment }, { status: 500 });
        }

        // 5. Map answers for DB
        const answersMap: Record<string, string> = {};
        responses.forEach((r: any) => {
            answersMap[r.questionId] = r.answer;
        });

        // 6. Insert into DB
        const { data, error } = await supabase.from('compliance_reports').insert([{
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
        }]);

        if (error) {
            console.error('Supabase insert error:', error);
        }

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