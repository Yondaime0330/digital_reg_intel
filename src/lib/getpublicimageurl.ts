// Get public image URL utility for MongoDB GridFS

export const getPublicImageUrl = (fileId: string): string => {
  console.log('Generating public URL for file ID:', fileId);

  // Return the API endpoint for serving the image
  const publicUrl = `/api/files/${fileId}`;

  return publicUrl;
};
