import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { OTPCode } from '@/models';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const email = body.email?.toLowerCase();
    const otp = body.otp;

    if (!email || !otp) {
      return NextResponse.json(
        { verified: false, message: 'Email and OTP are required.' },
        { status: 400 }
      );
    }

    const data = await OTPCode.findOne({ email }).sort({ expires_at: -1 }).lean().exec();

    if (!data) {
      return NextResponse.json(
        { verified: false, message: 'OTP not found for this email.' },
        { status: 400 }
      );
    }

    const expiresAt = new Date(data.expires_at);
    const currentTime = new Date();

    const isExpired = currentTime > expiresAt;
    const isMismatch = data.otp !== otp;

    if (isExpired) {
      await OTPCode.deleteMany({ email });
      return NextResponse.json({ verified: false, message: 'OTP expired.' }, { status: 400 });
    }

    if (isMismatch) {
      return NextResponse.json({ verified: false, message: 'Invalid OTP.' }, { status: 400 });
    }

    await OTPCode.deleteMany({ email });

    return NextResponse.json({ verified: true, message: 'OTP verified.' }, { status: 200 });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return NextResponse.json(
      { verified: false, message: 'Internal server error.' },
      { status: 500 }
    );
  }
}
