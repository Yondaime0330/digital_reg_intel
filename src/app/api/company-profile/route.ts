import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { CompanyProfile } from '@/models';

// Force dynamic rendering to prevent static generation errors
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    await connectToMongoDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const company = await CompanyProfile.findOne({ company_id: userId }).lean().exec();

    if (!company) {
      return NextResponse.json({ error: 'Company profile not found' }, { status: 404 });
    }

    return NextResponse.json(company);
  } catch (error) {
    console.error('Error fetching company profile:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const token = request.headers.get('authorization')?.split(' ')[1];

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized – no token provided' }, { status: 401 });
    }

    // Extract company data from the request body
    const body = await request.json();
    const { userId, company_name, website, industry, company_size, jurisdiction } = body;
    
    // Debug logging
    console.log('Received jurisdiction:', jurisdiction, 'Type:', typeof jurisdiction);
    
    // Ensure jurisdiction is an array
    const jurisdictionArray = Array.isArray(jurisdiction) ? jurisdiction : [jurisdiction].filter(Boolean);
    console.log('Processed jurisdiction array:', jurisdictionArray);

    // Check if the user already has a company profile
    const existingCompany = await CompanyProfile.findOne({ company_id: userId }).lean().exec();

    if (existingCompany) {
      // If a company profile exists, update it
      await CompanyProfile.findOneAndUpdate(
        { company_id: userId },
        {
          company_name,
          industry,
          size: company_size,
          jurisdiction: jurisdictionArray,
          description: website,
          updated_at: new Date(),
        },
        { new: true }
      );

      return NextResponse.json({
        message: 'Company profile updated successfully.',
      });
    } else {
      // If no company profile exists, create a new one for the user
      await CompanyProfile.create({
        company_id: userId,
        company_name,
        industry,
        size: company_size,
        jurisdiction: jurisdictionArray,
        description: website,
        created_at: new Date(),
        updated_at: new Date(),
      });

      return NextResponse.json({
        message: 'Company profile created successfully.',
      });
    }
  } catch (error) {
    console.error('Company profile error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
