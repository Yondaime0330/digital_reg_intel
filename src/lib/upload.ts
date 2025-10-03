import { connectToMongoDBNative } from './mongodb';
import { GridFSBucket } from 'mongodb';

// File upload utility using MongoDB GridFS
export const uploadProfileImage = async (userId: string, file: File): Promise<string> => {
  console.log("Uploading profile image...");
  console.log("User ID:", userId);
  console.log("File name:", file.name);

  try {
    // Connect to MongoDB
    const { db } = await connectToMongoDBNative();
    
    // Create GridFS bucket
    const bucket = new GridFSBucket(db, { bucketName: 'profile_images' });
    
    // Generate unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}_${Date.now()}.${fileExt}`;
    
    // Convert File to Buffer
    const buffer = Buffer.from(await file.arrayBuffer());
    
    // Create upload stream
    const uploadStream = bucket.openUploadStream(fileName, {
      metadata: {
        userId: userId,
        originalName: file.name,
        contentType: file.type,
        uploadDate: new Date()
      }
    });
    
    // Upload the file
    return new Promise((resolve, reject) => {
      uploadStream.on('error', (error) => {
        console.error('Upload error:', error);
        reject(error);
      });
      
      uploadStream.on('finish', () => {
        console.log('Upload completed:', uploadStream.id);
        console.log('File ID as string:', uploadStream.id.toString());
        // Return the file ID as the path
        resolve(uploadStream.id.toString());
      });
      
      uploadStream.write(buffer);
      uploadStream.end();
    });
    
  } catch (error) {
    console.error('Error uploading profile image:', error);
    throw new Error('Failed to upload profile image');
  }
};