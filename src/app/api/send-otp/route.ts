import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sendEmailViaSMTP } from '@/lib/emailService';
import { otpStore } from '@/lib/otp-store';
import { ChevronsLeftRightEllipsis } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

const sendOtpSchema = z.object({
    email: z.string().email('Invalid email address'),
});

 
// Generate 6-digit OTP
function generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        
        // Validate input
        // const validationResult = sendOtpSchema.safeParse(body);
        // if (!validationResult.success) {
        //     return NextResponse.json(
        //         {
        //             success: false,
        //             message: validationResult.error.issues[0].message
        //         },
        //         { status: 400 }
        //     );
        // }
        const { email } = body;
        const normalizedEmail = email.toLowerCase();

        // ✅ Step 1: Check if email already exists in profiles
        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('id')
            .eq('email', normalizedEmail)
            .single();

        if (profile && !profileError) {
            return NextResponse.json(
                { success: false, message: 'This email is already in use.' },
                { status: 400 }
            );
        }

        // ✅ Step 2: OTP resend cooldown
        const { data: existingOtpData } = await supabase
            .from('otp_codes')
            .select('*')
            .eq('email', normalizedEmail)
            .single();

        const now = new Date();
        const resendCooldown = 60 * 1000; // 1 minute

        if (
            existingOtpData &&
            new Date(existingOtpData.expires_at) > now &&
            new Date(existingOtpData.last_sent_at).getTime() + resendCooldown > now.getTime()
        ) {
            return NextResponse.json(
                { success: false, message: 'OTP already sent. Please wait.' },
                { status: 400 }
            );
        }

        // ✅ Step 3: Generate and upsert OTP
        const generatedOtp = generateOtp();
        const expirationTime = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes
        const { error: otpError } = await supabase
            .from('otp_codes')
            .upsert({
                email: normalizedEmail,
                otp: generatedOtp,
                expires_at: expirationTime.toISOString(),
                last_sent_at: new Date().toISOString(),
            })
            .eq('email', normalizedEmail);

        if (otpError) {
            console.error('Error saving OTP:', otpError.message);
            return NextResponse.json(
                { success: false, message: 'Failed to save OTP.' },
                { status: 500 }
            );
        }

        // ✅ Step 4: Send OTP email
        const html = `
            <div style="font-family: Arial, sans-serif; background-color: #f9f9f9; ">
              <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; box-shadow: 0 2px 6px rgba(0,0,0,0.05); padding: 30px;">
                <div style="text-align: center; margin-bottom: 20px;">
                  <h1>DigitalRegIntel</h1>
                </div>
                <h2 style="color: #1e293b; font-weight: 600;">Verify Your Email Address</h2>
                <p style="color: #334155; font-size: 15px;">
                  Thank you for using <strong>DigitalRegIntel</strong>. To continue, please use the one-time password (OTP) below:
                </p>
                <div style="text-align: center; margin: 30px 0;">
                  <span style="font-size: 24px; letter-spacing: 4px; color: #0f172a; font-weight: bold; background: #f1f5f9; padding: 10px 20px; border-radius: 6px;">
                    ${generatedOtp}
                  </span>
                </div>
                <p style="color: #64748b; font-size: 14px;">
                  This code is valid for the next 5 minutes. Please do not share it with anyone.
                </p>
                <p style="color: #64748b; font-size: 14px;">
                  If you did not request this code, please ignore this email or contact us at
                  <a href="mailto:support@digitalregintel.com" style="color: #0ea5e9; text-decoration: none;">support@digitalregintel.com</a>.
                </p>
                <div style="margin-top: 40px; border-top: 1px solid #e2e8f0; padding-top: 20px; text-align: center;">
                  <p style="color: #94a3b8; font-size: 13px;">
                    © ${new Date().getFullYear()} DigitalRegIntel. All rights reserved.
                  </p>
                  <p style="margin-top: 8px;">
                    <a href="https://x.com/RegIntelX" target="_blank" style="color: #0ea5e9; font-size: 13px; text-decoration: none;">
                      Follow us on Twitter
                    </a>
                  </p>
                </div>
              </div>
            </div>
        `;
        await sendEmailViaSMTP({
            to: normalizedEmail,
            subject: 'Your One-Time Password (OTP) - DigitalRegIntel',
            html,
        });
        

        return NextResponse.json(
            { success: true, message: 'OTP sent successfully' },
            { status: 200 }
        );

    } catch (error) {
        console.error('Send OTP API error:', error);
        return NextResponse.json(
            {
                success: false,
                message: 'Failed to send OTP'
            },
            { status: 500 }
        );
    }
}