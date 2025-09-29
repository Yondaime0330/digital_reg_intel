import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { supabase } from '@/lib/supabaseClient';

const loginSchema = z.object({
    email: z
        .string()
        .min(1, 'Email or username is required')
        .refine(
            (val) =>
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^[a-zA-Z0-9_.-]+$/.test(val),
            {
                message: 'Enter a valid email or username',
            }
        ),
    password: z.string().min(1, 'Password is required'),
});


export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        
        // Validate input
        const validationResult = loginSchema.safeParse(body);
        if (!validationResult.success) {
            return NextResponse.json(
                { 
                    success: false, 
                    message: validationResult.error.errors[0].message 
                },
                { status: 400 }
            );
        }

        const { email, password } = validationResult.data;
        let loginEmail = email;

        // Check if input is email or username
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (!isEmail) {
            // If it's a username, get the associated email
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('email')
                .eq('username', email)
                .single();

            if (profileError || !profile) {
                return NextResponse.json(
                    { 
                        success: false, 
                        message: 'Invalid username or email' 
                    },
                    { status: 401 }
                );
            }

            loginEmail = profile.email;
        }

        // Authenticate with Supabase
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email: loginEmail,
            password: password,
        });

        if (authError) {
            return NextResponse.json(
                { 
                    success: false, 
                    message: authError.message || 'Invalid credentials' 
                },
                { status: 401 }
            );
        }

        if (!authData.user) {
            return NextResponse.json(
                { 
                    success: false, 
                    message: 'Authentication failed' 
                },
                { status: 401 }
            );
        }

        // Get user profile data
        const { data: profileData, error: profileFetchError } = await supabase
            .from('profiles')
            .select('id, username, email, has_paid, twofa_enabled, created_at')
            .eq('id', authData.user.id)
            .single();

        if (profileFetchError || !profileData) {
            return NextResponse.json(
                { 
                    success: false, 
                    message: 'Failed to fetch user profile' 
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Login successful',
            user: {
                id: authData.user.id,
                email: authData.user.email,
                username: profileData.username,
                has_paid: profileData.has_paid,
                twofa_enabled: profileData.twofa_enabled,
                created_at: profileData.created_at,
            },
            session: {
                access_token: authData.session?.access_token,
                refresh_token: authData.session?.refresh_token,
            }
        });

    } catch (error) {
        console.error('Login API error:', error);
        return NextResponse.json(
            { 
                success: false, 
                message: 'Internal server error' 
            },
            { status: 500 }
        );
    }
}