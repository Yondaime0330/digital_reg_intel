import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
    const { email, username } = await request.json();

    if (!email || !username) {
        return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    try {
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: 587,
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        const htmlContent = `
        <div style="font-family: Arial, sans-serif; color: #1a1a1a; background-color: #f9f9f9; padding: 24px; line-height: 1.6;">
          <div style="max-width: 600px; margin: auto; background: #ffffff; padding: 32px; border-radius: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.05);">
            <p>Hi ${username},</p>
            <p>Welcome to <strong>DigitalRegIntel</strong> — your command center for staying ahead of AI, Blockchain, Crypto, and DeFi regulation.</p>
            <p>While others scramble to react, you'll be the one who sees it coming.</p>
  
            <p><strong>Here's what's now at your fingertips:</strong></p>
            <ul>
              <li><strong>RegIntelX</strong> – Your AI-powered assistant for real-time regulatory summaries and business impact insights</li>
              <li><strong>Cross-agency database</strong> – Covering 25+ U.S. and EU agencies, with current and pending regulations</li>
              <li><strong>Weekly compliance alerts</strong> – Filtered by your industry and risk profile. No noise, just what matters</li>
              <li><strong>Instant compliance assessment</strong> – Spot regulatory gaps before the auditors do</li>
            </ul>
  
            <p>With the average regulatory fine hitting <strong>$4.7M in 2024</strong>, being proactive isn't a luxury — it's a necessity.</p>
  
            <a href="https://www.digitalregintel.com" style="display:inline-block; padding: 12px 24px; margin-top: 20px; background-color: #3b82f6; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">
              Run Your First Regulatory Query →
            </a>
  
            <p style="font-size: 13px; color: #555; margin-top: 40px;">
              We're committed to building the most trusted source of regulatory intelligence. If you have feedback or suggestions, reply anytime — every message is reviewed by our team.
            </p>
  
            <p style="font-size: 13px; color: #555;">
              Welcome to your regulatory advantage.<br/>
              —<br/>
              The DigitalRegIntel Team<br/>
              <a href="https://www.digitalregintel.com">www.digitalregintel.com</a>
            </p>
  
            <p style="font-size: 13px; color: #555;"><strong>P.S.</strong> Your first compliance alert will arrive this Monday. Keep an eye out.</p>
          </div>
        </div>
      `;

        await transporter.sendMail({
            from: `"DigitalRegIntel" <${process.env.SMTP_USER}>`,
            to: email,
            subject: 'You\'re In: Your Regulatory Edge Starts Now',
            html: htmlContent,
        });

        return NextResponse.json({ success: true });
    } catch (err) {
        console.error('Email error:', err);
        return NextResponse.json({ error: 'Email failed' }, { status: 500 });
    }
}