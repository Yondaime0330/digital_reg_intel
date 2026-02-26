import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { DRSRProfile } from '@/models';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    if (!userId) return NextResponse.json({ error: 'User ID required' }, { status: 401 });

    const profile = await DRSRProfile.findOne({ user_id: userId }).lean();
    return NextResponse.json({ data: profile });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();
    const body = await request.json();
    const { userId, ...profileData } = body;
    if (!userId) return NextResponse.json({ error: 'User ID required' }, { status: 401 });

    const profile = await DRSRProfile.findOneAndUpdate(
      { user_id: userId },
      {
        user_id: userId,
        company_name: profileData.companyName || '',
        company_website: profileData.companyWebsite || '',
        company_description: profileData.companyDescription || '',
        supervisory_owner_name: profileData.supervisoryOwnerName || '',
        supervisory_owner_role: profileData.supervisoryOwnerRole || '',
        supervisory_owner_role_other: profileData.supervisoryOwnerRoleOther || '',
        sectors: profileData.sectors || [],
        jurisdictions: profileData.jurisdictions || [],
        primary_customers: profileData.primaryCustomers || '',
        has_sponsor_bank: profileData.hasSponsorBank === 'Yes',
        sponsor_banks: (profileData.sponsorBanks || []).filter((b: any) => b.bankName?.trim()).map((b: any) => ({
          bank_name: b.bankName,
          relationship_type: b.relationshipType || 'BaaS Sponsor',
          effective_date: b.effectiveDate || '',
        })),
        services_performed: profileData.servicesPerformed || [],
        uses_ai: profileData.usesAI || '',
        ai_capabilities: profileData.aiCapabilities || [],
        eu_ai_exposure: profileData.euAIExposure || '',
        ai_trained_on_public_data: profileData.aiTrainedOnPublicData || '',
        makes_decisions_about_individuals: profileData.makesDecisionsAboutIndividuals || '',
        issues_digital_assets: profileData.issuesDigitalAssets || '',
        digital_asset_activities: profileData.digitalAssetActivities || [],
        custody_declaration: profileData.custodyDeclaration || '',
        collects_personal_data: profileData.collectsPersonalData || '',
        sensitive_data_types: profileData.sensitiveDataTypes || [],
        transfers_data_across_borders: profileData.transfersDataAcrossBorders || '',
        monthly_transaction_volume: profileData.monthlyTransactionVolume || '',
        end_user_account_count: profileData.endUserAccountCount || '',
        platform_client_count: profileData.platformClientCount || '',
        raised_institutional_capital: profileData.raisedInstitutionalCapital || '',
        updated_at: new Date(),
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({ message: 'Profile saved', data: profile });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
