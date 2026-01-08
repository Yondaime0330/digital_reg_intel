import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { DRSR } from '@/models';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const {
      userId,
      companyName,
      companyWebsite,
      purpose,
      recordDate,
      recordDateConfirmed,
      sectors,
      otherSector,
      jurisdictions,
      otherJurisdiction,
      primaryCustomers,
      usesAI,
      aiTrainedOnPublicData,
      makesDecisionsAboutIndividuals,
      collectsPersonalData,
      sensitiveDataTypes,
      transfersDataAcrossBorders,
      issuesDigitalAssets,
      providesCustodialServices,
      usesDAO,
      registeredWithFinancialRegulator,
      financialRegulatorDetails,
      regulatoryOversightRole,
      otherOversightRole,
      raisedInstitutionalCapital,
      companyDescription,
      informationAccurate,
      understandsAwarenessNotCompliance,
      acknowledgesNotLegalAdvice,
      submittedBy,
      submissionDate,
      submittedAt,
    } = body;

    // Validate required fields
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 401 });
    }

    if (!companyName || !purpose || !recordDateConfirmed) {
      return NextResponse.json(
        { error: 'Missing required fields: companyName, purpose, and recordDateConfirmed are required' },
        { status: 400 }
      );
    }

    if (!sectors || sectors.length === 0) {
      return NextResponse.json({ error: 'At least one sector must be selected' }, { status: 400 });
    }

    if (!jurisdictions || jurisdictions.length === 0) {
      return NextResponse.json({ error: 'At least one jurisdiction must be selected' }, { status: 400 });
    }

    if (!primaryCustomers || !regulatoryOversightRole || !raisedInstitutionalCapital || !companyDescription) {
      return NextResponse.json(
        { error: 'Missing required fields in Section 6' },
        { status: 400 }
      );
    }

    if (!informationAccurate || !understandsAwarenessNotCompliance || !acknowledgesNotLegalAdvice) {
      return NextResponse.json(
        { error: 'All acknowledgments must be confirmed' },
        { status: 400 }
      );
    }

    if (!submittedBy) {
      return NextResponse.json({ error: 'Submitted by field is required' }, { status: 400 });
    }

    // Process sectors - handle "Other" option
    const processedSectors = sectors.includes('Other') && otherSector
      ? [...sectors.filter((s: string) => s !== 'Other'), otherSector]
      : sectors;

    // Process jurisdictions - handle "Other" option
    const processedJurisdictions = jurisdictions.includes('Other') && otherJurisdiction
      ? [...jurisdictions.filter((j: string) => j !== 'Other'), otherJurisdiction]
      : jurisdictions;

    // Process regulatory oversight role - handle "Other" option
    const processedOversightRole = regulatoryOversightRole === 'Other' && otherOversightRole
      ? otherOversightRole
      : regulatoryOversightRole;

    // Create DRSR document
    const newDRSR = new DRSR({
      user_id: userId,
      company_name: companyName,
      company_website: companyWebsite || undefined,
      purpose,
      record_date: new Date(recordDate),
      record_date_confirmed: recordDateConfirmed,
      sectors: processedSectors,
      other_sector: otherSector || undefined,
      jurisdictions: processedJurisdictions,
      other_jurisdiction: otherJurisdiction || undefined,
      primary_customers: primaryCustomers,
      uses_ai: usesAI || undefined,
      ai_trained_on_public_data: aiTrainedOnPublicData || undefined,
      makes_decisions_about_individuals: makesDecisionsAboutIndividuals || undefined,
      collects_personal_data: collectsPersonalData || undefined,
      sensitive_data_types: sensitiveDataTypes || [],
      transfers_data_across_borders: transfersDataAcrossBorders || undefined,
      issues_digital_assets: issuesDigitalAssets || undefined,
      provides_custodial_services: providesCustodialServices || undefined,
      uses_dao: usesDAO || undefined,
      registered_with_financial_regulator: registeredWithFinancialRegulator || undefined,
      financial_regulator_details: financialRegulatorDetails || undefined,
      regulatory_oversight_role: processedOversightRole,
      other_oversight_role: otherOversightRole || undefined,
      raised_institutional_capital: raisedInstitutionalCapital,
      company_description: companyDescription,
      information_accurate: informationAccurate,
      understands_awareness_not_compliance: understandsAwarenessNotCompliance,
      acknowledges_not_legal_advice: acknowledgesNotLegalAdvice,
      submitted_by: submittedBy,
      submission_date: new Date(submissionDate || submittedAt || Date.now()),
      created_at: new Date(),
      updated_at: new Date(),
    });

    await newDRSR.save();

    return NextResponse.json({
      message: 'DRSR submitted successfully',
      drsrId: String(newDRSR._id),
      data: {
        _id: String(newDRSR._id),
        company_name: newDRSR.company_name,
        purpose: newDRSR.purpose,
        record_date: newDRSR.record_date,
        created_at: newDRSR.created_at,
      },
    });
  } catch (error: any) {
    console.error('Error submitting DRSR:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to submit DRSR' },
      { status: 500 }
    );
  }
}

