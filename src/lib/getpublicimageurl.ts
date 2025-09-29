import { supabase } from "./supabaseClient";

export const getPublicImageUrl = (path: string) => {
  console.log("Generating public URL for path:", path);

  const { data } = supabase.storage
    .from("profile-images")
    .getPublicUrl(path);

  console.log("Generated public URL:", data.publicUrl);
  
  return data.publicUrl;
};
