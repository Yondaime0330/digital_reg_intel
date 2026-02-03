import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { DRSR } from '@/models';
import { generateDRSRPDF, DRSRData } from '@/lib/drsr/pdf-generator';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectToMongoDB();

    const { id } = params;

    if (!id) {
      return NextResponse.json({ error: 'DRSR ID is required' }, { status: 400 });
    }

    // Fetch DRSR from database
    const drsr = await DRSR.findById(id);

    if (!drsr) {
      return NextResponse.json({ error: 'DRSR not found' }, { status: 404 });
    }

    // Generate record ID display
    const year = new Date(drsr.created_at).getFullYear();
    const shortId = drsr?._id?.toString().slice(-5).toUpperCase();
    const recordIdDisplay = `DRSR-${year}-${shortId}`;

    // Prepare data for PDF generation
    const drsrData: DRSRData = {
      _id: drsr?._id?.toString() || '',
      record_id_display: recordIdDisplay,
      company_name: drsr.company_name,
      company_website: drsr.company_website,
      purpose: drsr.purpose,
      record_date: drsr.record_date,
      record_date_confirmed: drsr.record_date_confirmed,
      sectors: drsr.sectors,
      other_sector: drsr.other_sector,
      jurisdictions: drsr.jurisdictions,
      other_jurisdiction: drsr.other_jurisdiction,
      primary_customers: drsr.primary_customers,
      uses_ai: drsr.uses_ai,
      ai_trained_on_public_data: drsr.ai_trained_on_public_data,
      makes_decisions_about_individuals: drsr.makes_decisions_about_individuals,
      collects_personal_data: drsr.collects_personal_data,
      sensitive_data_types: drsr.sensitive_data_types || [],
      transfers_data_across_borders: drsr.transfers_data_across_borders,
      issues_digital_assets: drsr.issues_digital_assets,
      provides_custodial_services: drsr.provides_custodial_services,
      uses_dao: drsr.uses_dao,
      registered_with_financial_regulator: drsr.registered_with_financial_regulator,
      financial_regulator_details: drsr.financial_regulator_details,
      regulatory_oversight_role: drsr.regulatory_oversight_role,
      other_oversight_role: drsr.other_oversight_role,
      raised_institutional_capital: drsr.raised_institutional_capital,
      company_description: drsr.company_description,
      information_accurate: drsr.information_accurate,
      understands_awareness_not_compliance: drsr.understands_awareness_not_compliance,
      acknowledges_not_legal_advice: drsr.acknowledges_not_legal_advice,
      submitted_by: drsr.submitted_by,
      submission_date: drsr.submission_date,
      created_at: drsr.created_at,
    };

    // Generate PDF
    const pdfBuffer = await generateDRSRPDF(drsrData);

    // Return PDF as download
    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${recordIdDisplay}.pdf"`,
        'Content-Length': pdfBuffer.length.toString(),
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  } catch (error: any) {
    console.error('PDF generation error:', error);
    return NextResponse.json(
      { error: error.message || 'PDF generation failed' },
      { status: 500 }
    );
  }
}

