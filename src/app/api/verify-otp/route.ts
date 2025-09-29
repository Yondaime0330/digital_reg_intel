import { supabase } from '@/lib/supabaseClient';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    const body = await request.json();
    const email = body.email?.toLowerCase();
    const otp = body.otp;

    if (!email || !otp) {
        return NextResponse.json({ verified: false, message: "Email and OTP are required." }, { status: 400 });
    }

    const { data, error } = await supabase
        .from('otp_codes')
        .select('*')
        .eq('email', email)
        .order('expires_at', { ascending: false })
        .limit(1)
        .single();

    if (error) {
        console.error('Error fetching OTP:', error.message);
        return NextResponse.json({ verified: false, message: "Internal server error." }, { status: 500 });
    }

    if (!data) {
        return NextResponse.json({ verified: false, message: "OTP not found for this email." }, { status: 400 });
    }

    const expiresAt = new Date(data.expires_at);
    const currentTime = new Date();

    const isExpired = currentTime > expiresAt;
    const isMismatch = data.otp !== otp;

    if (isExpired) {
        await supabase.from('otp_codes').delete().eq('email', email);
        return NextResponse.json({ verified: false, message: "OTP expired." }, { status: 400 });
    }

    if (isMismatch) {
        return NextResponse.json({ verified: false, message: "Invalid OTP." }, { status: 400 });
    }

    await supabase.from('otp_codes').delete().eq('email', email);

    return NextResponse.json({ verified: true, message: "OTP verified." }, { status: 200 });
}