import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { registerSchema } from '@/lib/schemas/registerSchema';
import { supabase } from '@/lib/supabaseClient';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        
        // Validate input
        const validationResult = registerSchema.safeParse(body);
        if (!validationResult.success) {
            return NextResponse.json(
                { 
                    success: false, 
                    message: validationResult.error.errors[0].message 
                },
                { status: 400 }
            );
        }

        const { username, email, password } = validationResult.data;
        const normalizedEmail = email.toLowerCase();

        // Check if user already exists
        const { data: existingUser, error: userCheckError } = await supabase
            .from('profiles')
            .select('id, email, username')
            .or(`email.eq.${normalizedEmail},username.eq.${username}`)
            .single();

        if (existingUser && !userCheckError) {
            if (existingUser.email === normalizedEmail) {
                return NextResponse.json(
                    { 
                        success: false, 
                        message: 'An account with this email already exists' 
                    },
                    { status: 409 }
                );
            }
            if (existingUser.username === username) {
                return NextResponse.json(
                    { 
                        success: false, 
                        message: 'Username is already taken' 
                    },
                    { status: 409 }
                );
            }
        }

        // Create user with Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: normalizedEmail,
            password: password,
        });

        if (authError) {
            return NextResponse.json(
                { 
                    success: false, 
                    message: authError.message || 'Failed to create account' 
                },
                { status: 400 }
            );
        }

        if (!authData.user) {
            return NextResponse.json(
                { 
                    success: false, 
                    message: 'Failed to create user account' 
                },
                { status: 500 }
            );
        }

        // Create user profile
        const { error: profileError } = await supabase
            .from('profiles')
            .insert({
                id: authData.user.id,
                username: username,
                email: normalizedEmail,
                has_paid: false,
                twofa_enabled: false,
                created_at: new Date().toISOString(),
            });

        if (profileError) {
            // If profile creation fails, clean up the auth user
            await supabase.auth.admin.deleteUser(authData.user.id);
            return NextResponse.json(
                { 
                    success: false, 
                    message: 'Failed to create user profile' 
                },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
            message: 'Account created successfully',
            user: {
                id: authData.user.id,
                email: authData.user.email,
                username: username,
                has_paid: false,
                twofa_enabled: false,
            },
        });

    } catch (error) {
        console.error('Signup API error:', error);
        return NextResponse.json(
            { 
                success: false, 
                message: 'Internal server error' 
            },
            { status: 500 }
        );
    }
}