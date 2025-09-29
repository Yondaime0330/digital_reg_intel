import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabaseClient';

export async function POST(request: NextRequest) {
    const { email } = await request.json();

    if (!email) return NextResponse.json({ error: 'Email is required' }, { status: 400 });

    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', email)
            .single();

        if (error && error.code !== 'PGRST116') {
            console.error("Supabase error:", error);
            return NextResponse.json({ error: 'Database error' }, { status: 500 });
        }

        return NextResponse.json({ exists: !!data });
    } catch (err) {
        console.error("Unexpected error:", err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
