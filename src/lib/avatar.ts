import imageCompression from "browser-image-compression";
import { createClient } from "@/lib/supabase/client";

export async function uploadPublicAvatar(file: File): Promise<string | null> {
  if (!file.type.startsWith("image/")) throw new Error("Choisis un fichier image.");
  const compressed = await imageCompression(file, {
    maxSizeMB: 0.35, maxWidthOrHeight: 512, useWebWorker: true,
    fileType: "image/webp"
  });
  const supabase = createClient();
  const path = `public/${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage.from("avatars").upload(path, compressed, {
    contentType: "image/webp", upsert: false
  });
  if (error) throw error;
  return path;
}
