import { NextRequest, NextResponse } from 'next/server';
import { connectToMongoDBNative } from '@/lib/mongodb';
import { GridFSBucket, ObjectId } from 'mongodb';

export async function GET(
  request: NextRequest,
  { params }: { params: { fileId: string } }
) {
  try {
    const { fileId } = params;
    
    if (!fileId) {
      return new NextResponse('File ID is required', { status: 400 });
    }

    // Connect to MongoDB
    const { db } = await connectToMongoDBNative();
    
    // Create GridFS bucket
    const bucket = new GridFSBucket(db, { bucketName: 'profile_images' });
    
    // Convert fileId to ObjectId
    let objectId;
    try {
      objectId = new ObjectId(fileId);
    } catch (error) {
      console.error('Invalid file ID format:', error);
      return new NextResponse('Invalid file ID format', { status: 400 });
    }

    // Find the file metadata
    const files = await bucket.find({ _id: objectId }).toArray();
    
    if (files.length === 0) {
      console.log('File not found for ID:', fileId);
      return new NextResponse('File not found', { status: 404 });
    }
    
    const file = files[0];
    console.log('Found file:', file.filename, 'Size:', file.length);
    
    // Create download stream
    const downloadStream = bucket.openDownloadStream(objectId);
    
    // Set appropriate headers
    const headers = new Headers();
    headers.set('Content-Type', file.metadata?.contentType || 'application/octet-stream');
    headers.set('Content-Length', file.length.toString());
    headers.set('Cache-Control', 'public, max-age=31536000'); // Cache for 1 year
    
    // Convert stream to buffer
    const chunks: Buffer[] = [];
    
    return new Promise<NextResponse>((resolve, reject) => {
      downloadStream.on('data', (chunk) => {
        chunks.push(chunk);
      });
      
      downloadStream.on('end', () => {
        const buffer = Buffer.concat(chunks);
        resolve(new NextResponse(buffer, { headers }));
      });
      
      downloadStream.on('error', (error) => {
        console.error('Download error:', error);
        reject(new NextResponse('Error downloading file', { status: 500 }));
      });
    });
    
  } catch (error) {
    console.error('Error serving file:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
