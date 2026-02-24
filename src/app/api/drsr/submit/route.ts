import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { DRSR } from '@/models';
import { generateDRSR } from '@/lib/drsr/generate-drsr';
import { determineSectorVariant } from '@/lib/drsr/sector-templates';
import type { V2IntakeData } from '@/lib/drsr/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();
    const body = await request.json();

    const userId = body.userId;
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 401 });
    }

    if (!body.companyName?.trim()) {
      return NextResponse.json({ error: 'Company name is required' }, { status: 400 });
    }
    if (!body.sectors || body.sectors.length === 0) {
      return NextResponse.json({ error: 'At least one sector is required' }, { status: 400 });
    }
    if (!body.jurisdictions || body.jurisdictions.length === 0) {
      return NextResponse.json({ error: 'At least one jurisdiction is required' }, { status: 400 });
    }
    if (!body.informationAccurate || !body.understandsAwarenessNotCompliance || !body.acknowledgesNotLegalAdvice) {
      return NextResponse.json({ error: 'All acknowledgments must be confirmed' }, { status: 400 });
    }
    if (!body.submittedBy?.trim()) {
      return NextResponse.json({ error: 'Submitted by is required' }, { status: 400 });
    }

    // Process sectors (handle "Other")
    const sectors = body.sectors.includes('Other') && body.otherSector
      ? [...body.sectors.filter((s: string) => s !== 'Other'), body.otherSector]
      : body.sectors;

    const jurisdictions = body.jurisdictions.includes('Other') && body.otherJurisdiction
      ? [...body.jurisdictions.filter((j: string) => j !== 'Other'), body.otherJurisdiction]
      : body.jurisdictions;

    // Build v2 intake for generation
    const intake: V2IntakeData = {
      recordType: body.recordType || body.purpose || 'Baseline DRSR',
      recordDate: body.recordDate || new Date().toISOString().split('T')[0],
      companyName: body.companyName,
      companyWebsite: body.companyWebsite,
      companyDescription: body.companyDescription || body.companyDescription || '',
      supervisoryOwnerName: body.supervisoryOwnerName || body.submittedBy || '',
      supervisoryOwnerRole: body.supervisoryOwnerRole || body.regulatoryOversightRole || '',
      supervisoryOwnerRoleOther: body.supervisoryOwnerRoleOther || body.otherOversightRole,
      supervisoryOwnerAuthorityConfirmed: body.supervisoryOwnerAuthorityConfirmed ?? true,
      sectors,
      jurisdictions,
      primaryCustomers: body.primaryCustomers || '',
      hasSponsorBank: body.hasSponsorBank === 'Yes',
      sponsorBanks: (body.sponsorBanks || []).filter((b: any) => b.bankName?.trim()).map((b: any) => ({
        bankName: b.bankName,
        relationshipType: b.relationshipType || b.relationship_type || 'BaaS Sponsor',
        servicesEnabled: b.servicesEnabled || b.services_enabled || body.servicesPerformed || [],
        effectiveDate: b.effectiveDate || b.effective_date || '',
      })),
      servicesPerformed: body.servicesPerformed || [],
      usesAI: body.usesAI || body.uses_ai,
      aiCapabilities: body.aiCapabilities || body.ai_capabilities || [],
      aiDeploymentContext: body.aiDeploymentContext,
      euAIExposure: body.euAIExposure,
      aiTrainedOnPublicData: body.aiTrainedOnPublicData || body.ai_trained_on_public_data,
      makesDecisionsAboutIndividuals: body.makesDecisionsAboutIndividuals || body.makes_decisions_about_individuals,
      issuesDigitalAssets: body.issuesDigitalAssets || body.issues_digital_assets,
      digitalAssetActivities: body.digitalAssetActivities || body.digital_asset_activities || [],
      custodyDeclaration: body.custodyDeclaration,
      providesCustodialServices: body.providesCustodialServices || body.provides_custodial_services,
      usesDAO: body.usesDAO || body.uses_dao,
      collectsPersonalData: body.collectsPersonalData || body.collects_personal_data,
      sensitiveDataTypes: body.sensitiveDataTypes || body.sensitive_data_types || [],
      transfersDataAcrossBorders: body.transfersDataAcrossBorders || body.transfers_data_across_borders,
      registeredWithFinancialRegulator: body.registeredWithFinancialRegulator || body.registered_with_financial_regulator,
      financialRegulatorDetails: body.financialRegulatorDetails || body.financial_regulator_details,
      monthlyTransactionVolume: body.monthlyTransactionVolume,
      endUserAccountCount: body.endUserAccountCount,
      platformClientCount: body.platformClientCount,
      raisedInstitutionalCapital: body.raisedInstitutionalCapital || '',
      informationAccurate: body.informationAccurate,
      understandsAwarenessNotCompliance: body.understandsAwarenessNotCompliance,
      acknowledgesNotLegalAdvice: body.acknowledgesNotLegalAdvice,
      submittedBy: body.submittedBy,
      submittedByTitle: body.submittedByTitle,
    };

    // Generate DRSR (deterministic — Sections 1, 2, and scaffolded 3)
    const drsrRecord = generateDRSR(intake);
    const variant = determineSectorVariant(sectors);

    // Persist to MongoDB with frozen section content
    const newDRSR = new DRSR({
      user_id: userId,
      record_id: drsrRecord.recordId,
      company_name: body.companyName,
      company_website: body.companyWebsite || undefined,
      company_description: body.companyDescription || '',
      purpose: intake.recordType,
      record_date: new Date(intake.recordDate),
      record_date_confirmed: body.recordDateConfirmed ?? true,
      supervisory_owner_name: intake.supervisoryOwnerName,
      supervisory_owner_role: intake.supervisoryOwnerRole,
      supervisory_owner_role_other: intake.supervisoryOwnerRoleOther,
      supervisory_owner_authority_confirmed: intake.supervisoryOwnerAuthorityConfirmed,
      sectors,
      other_sector: body.otherSector,
      jurisdictions,
      other_jurisdiction: body.otherJurisdiction,
      primary_customers: intake.primaryCustomers,
      sector_variant: variant,
      has_sponsor_bank: intake.hasSponsorBank,
      sponsor_banks: intake.sponsorBanks?.map(b => ({
        bank_name: b.bankName,
        relationship_type: b.relationshipType,
        services_enabled: b.servicesEnabled,
        effective_date: b.effectiveDate,
      })) || [],
      services_performed: intake.servicesPerformed || [],
      uses_ai: intake.usesAI,
      ai_capabilities: intake.aiCapabilities || [],
      ai_trained_on_public_data: intake.aiTrainedOnPublicData,
      makes_decisions_about_individuals: intake.makesDecisionsAboutIndividuals,
      issues_digital_assets: intake.issuesDigitalAssets,
      digital_asset_activities: intake.digitalAssetActivities || [],
      custody_declaration: intake.custodyDeclaration,
      provides_custodial_services: intake.providesCustodialServices,
      uses_dao: intake.usesDAO,
      collects_personal_data: intake.collectsPersonalData,
      sensitive_data_types: intake.sensitiveDataTypes || [],
      transfers_data_across_borders: intake.transfersDataAcrossBorders,
      registered_with_financial_regulator: intake.registeredWithFinancialRegulator,
      financial_regulator_details: intake.financialRegulatorDetails,
      monthly_transaction_volume: intake.monthlyTransactionVolume,
      end_user_account_count: intake.endUserAccountCount,
      platform_client_count: intake.platformClientCount,
      raised_institutional_capital: intake.raisedInstitutionalCapital,

      // Frozen section content
      section1_content: drsrRecord.section1,
      section2_content: drsrRecord.section2,
      section3_content: drsrRecord.section3,

      information_accurate: body.informationAccurate,
      understands_awareness_not_compliance: body.understandsAwarenessNotCompliance,
      acknowledges_not_legal_advice: body.acknowledgesNotLegalAdvice,
      submitted_by: body.submittedBy,
      submitted_by_title: body.submittedByTitle,
      submission_date: new Date(),
      generated_at: new Date(),
      created_at: new Date(),
      updated_at: new Date(),

      // Legacy compat
      regulatory_oversight_role: intake.supervisoryOwnerRole,
      other_oversight_role: intake.supervisoryOwnerRoleOther,
    });

    await newDRSR.save();

    return NextResponse.json({
      message: 'DRSR generated successfully',
      drsrId: String(newDRSR._id),
      recordId: drsrRecord.recordId,
      data: {
        _id: String(newDRSR._id),
        record_id: drsrRecord.recordId,
        company_name: newDRSR.company_name,
        purpose: newDRSR.purpose,
        record_date: newDRSR.record_date,
        sector_variant: variant,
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
