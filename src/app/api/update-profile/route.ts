import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDB } from '@/lib/mongodb';
import { UserMetadata } from '@/models';

export async function POST(request: NextRequest) {
  try {
    await connectToMongoDB();

    const body = await request.json();
    const { userId, jobTitle, phoneNumber, user_role, focus_domains, jurisdictions } = body;

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Check if metadata already exists for user
    const existing = await UserMetadata.findOne({ user_id: userId }).lean().exec();

    let result;
    if (existing) {
      // Update existing metadata
      result = await UserMetadata.findOneAndUpdate(
        { user_id: userId },
        {
          job_title: jobTitle,
          phone_number: phoneNumber,
          user_role,
          focus_domains,
          jurisdictions,
          updated_at: new Date(),
        },
        { new: true }
      );
    } else {
      // Insert new metadata
      result = await UserMetadata.create({
        user_id: userId,
        job_title: jobTitle,
        phone_number: phoneNumber,
        user_role,
        focus_domains,
        jurisdictions,
      });
    }

    if (!result) {
      return NextResponse.json({ error: 'Failed to save profile' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Profile updated successfully', data: result });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
