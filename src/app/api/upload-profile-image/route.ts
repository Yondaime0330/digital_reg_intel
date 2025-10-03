import { NextRequest, NextResponse } from 'next/server';
import { uploadProfileImage } from '@/lib/upload';
import { connectToMongoDB, connectToMongoDBNative } from '@/lib/mongodb';
import { User } from '@/models';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const userId = formData.get('userId') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.' 
      }, { status: 400 });
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: 'File too large. Maximum size is 5MB.' 
      }, { status: 400 });
    }

    const fileId = await uploadProfileImage(userId, file);

    // Update user profile with the new image
    await connectToMongoDB();
    await User.findByIdAndUpdate(
      userId, 
      { 
        $set: { 
          profile_image: fileId,
          updated_at: new Date()
        }
      }, 
      { new: true, runValidators: true }
    );
    return NextResponse.json({ 
      message: 'Profile image uploaded successfully',
      fileId: fileId,
      imageUrl: `/api/files/${fileId}`
    });

  } catch (error) {
    console.error('Error uploading profile image:', error);
    return NextResponse.json({ 
      error: 'Failed to upload profile image' 
    }, { status: 500 });
  }
}
