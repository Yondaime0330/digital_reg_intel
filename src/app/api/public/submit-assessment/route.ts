import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { Scorecard } from '@/models';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const {
      company_name,
      email,
      website,
      industry,
      company_size,
      jurisdiction,
      assessment_data,
    } = body;

    // Validate required fields
    if (!company_name || !email || !assessment_data) {
      return NextResponse.json(
        { error: 'Missing required fields: company_name, email, and assessment_data are required' },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ error: 'Invalid email format' }, { status: 400 });
    }

    // Prepare user_input for external API
    const user_input = {
      company: company_name,
      industry_focus: assessment_data.industry_focus || [],
      jurisdictions: assessment_data.jurisdictions || [],
      digital_assets: assessment_data.digital_assets || false,
      customer_financial_data: assessment_data.customer_financial_data || false,
      institutional_investors: assessment_data.institutional_investors || false,
      trained_AI_models: assessment_data.trained_AI_models || false,
      custodial_services_or_crypto_wallets:
        assessment_data.custodial_services_or_crypto_wallets || false,
      decentralized_governance: assessment_data.decentralized_governance || false,
      financial_regulator: assessment_data.financial_regulator || false,
      compliance_audits: assessment_data.compliance_audits || false,
    };

    // Call external API to generate scorecard
    let externalData = null;
    try {
      const externalResponse = await fetch('https://api.digitalregintel.com/api/v1/scorecard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_input,
          // Use email as a temporary user identifier for public assessments
          user: `public_${email}`,
        }),
      });

      if (!externalResponse.ok) {
        const errorText = await externalResponse.text();
        console.error('External API error:', errorText);
        throw new Error(`External API error: ${externalResponse.statusText}`);
      }

      externalData = await externalResponse.json();
    } catch (fetchErr: any) {
      console.error('External fetch error:', fetchErr);
      return NextResponse.json(
        { error: 'Failed to generate scorecard. Please try again later.' },
        { status: 500 }
      );
    }

    // Extract scorecard data from external API response
    let scorecardResult = null;
    if (externalData.status === 'success' && externalData.result) {
      scorecardResult = externalData.result;
    } else if (externalData._id) {
      scorecardResult = externalData;
    } else {
      return NextResponse.json(
        { error: 'Invalid response format from scorecard API' },
        { status: 500 }
      );
    }

    // Save scorecard to database
    // For public assessments, we store the email as the user identifier
    const newScorecard = new Scorecard({
      user: `public_${email}`, // Store email as user identifier for public assessments
      input: {
        company: company_name,
        industry_focus: user_input.industry_focus,
        jurisdictions: user_input.jurisdictions,
        digital_assets: user_input.digital_assets,
        customer_financial_data: user_input.customer_financial_data,
        institutional_investors: user_input.institutional_investors,
        trained_AI_models: user_input.trained_AI_models,
        custodial_services_or_crypto_wallets: user_input.custodial_services_or_crypto_wallets,
        decentralized_governance: user_input.decentralized_governance,
        financial_regulator: user_input.financial_regulator,
        compliance_audits: user_input.compliance_audits,
      },
      result: scorecardResult.result || {},
      created_at: new Date(),
    });

    await newScorecard.save();

    // Return the scorecard ID for redirect
    return NextResponse.json({
      message: 'Assessment submitted successfully',
      scorecardId: newScorecard._id.toString(),
      data: scorecardResult,
    });
  } catch (err: any) {
    console.error('Error during /api/public/submit-assessment:', err);
    return NextResponse.json(
      { error: err.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

