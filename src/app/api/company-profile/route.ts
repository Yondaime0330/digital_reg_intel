import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabaseClient";

export async function POST(request: NextRequest) {
    try {
        const token = request.headers.get('authorization')?.split(' ')[1];

        if (!token) {
            return NextResponse.json({ error: 'Unauthorized – no token provided' }, { status: 401 });
        }

        // Extract company data from the request body
        const body = await request.json();
        const { userId, company_name, website, industry, company_size, jurisdiction } = body;

        // Check if the user already has a company profile
        const { data: existingCompany, error: existingCompanyError } = await supabase
            .from('company_profiles')
            .select('id, user_id')
            .eq('user_id', userId)
            .single();  // Expecting a single row but checking for multiple results

        if (existingCompanyError && existingCompanyError.code !== 'PGRST116') {
            // If the error is not 'No rows found', it means something else went wrong
            return NextResponse.json({ error: existingCompanyError.message }, { status: 500 });
        }

        if (existingCompany) {
            // If a company profile exists, update it
            const { data, error } = await supabase
                .from('company_profiles')
                .upsert({
                    id: existingCompany.id,  // Use the existing company ID to update
                    user_id: userId,
                    company_name,
                    website,
                    industry,
                    company_size,
                    jurisdiction
                })
                .single();  // We expect only one row back

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json({
                message: 'Company profile updated successfully.'
            });
        } else {
            // If no company profile exists, create a new one for the user
            const { data, error } = await supabase
                .from('company_profiles')
                .insert([
                    {
                        user_id: userId,
                        company_name,
                        website,
                        industry,
                        company_size,
                        jurisdiction
                    },
                ])
                .single();  // The `.single()` ensures you get only one row back

            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            }

            return NextResponse.json({
                message: 'Company profile created successfully.'
            });
        }
    } catch (error) {
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}