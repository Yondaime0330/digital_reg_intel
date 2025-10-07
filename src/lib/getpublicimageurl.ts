// Get public image URL utility for MongoDB GridFS

export const getPublicImageUrl = (fileId: string): string => {
  // Return the API endpoint for serving the image
  const publicUrl = `/api/files/${fileId}`;

  return publicUrl;
};
