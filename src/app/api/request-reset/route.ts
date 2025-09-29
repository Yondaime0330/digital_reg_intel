import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ message: 'Email is required' }, { status: 400 });
        }

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: '/reset-password',
        });

        if (error) {
            return NextResponse.json({ message: 'Failed to send reset email', error }, { status: 500 });
        }

        return NextResponse.json({ message: 'Reset email sent successfully' }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: 'Invalid request body' }, { status: 400 });
    }
}