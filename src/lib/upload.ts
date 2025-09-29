import { supabase } from "./supabaseClient";

export const uploadProfileImage = async (userId: string, file: File) => {
  console.log("Uploading profile image...");
  console.log("User ID:", userId);
  console.log("File name:", file.name);

  const fileExt = file.name.split('.').pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `profile/${userId}/${fileName}`;

  console.log("Generated filePath:", filePath);

  const { data, error } = await supabase.storage
    .from('profile-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: true,
    });

  if (error) {
    console.error("Upload Error:", error.message);
    throw error;
  }

  console.log("Upload Success. Storage data:", data);

  return filePath; // Only path, not URL
};
