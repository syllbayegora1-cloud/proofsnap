import { createClient } from "@/lib/supabase/client";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;

const mimeExtensions: Record<string, "png" | "jpg" | "jpeg" | "webp"> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/webp": "webp"
};

function resolveExtension(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase();
  if (fromName === "png" || fromName === "jpg" || fromName === "jpeg" || fromName === "webp") {
    return fromName;
  }
  return mimeExtensions[file.type] ?? null;
}

/**
 * Envoie le logo dans le bucket public `logos`.
 * Chemin imposé par la RLS : `<user_id>/<workspace_id>/logo.<extension>`.
 * Retourne l'URL publique à enregistrer dans `workspaces.logo_url`.
 */
export async function uploadWorkspaceLogo({
  file,
  userId,
  workspaceId
}: {
  file: File;
  userId: string;
  workspaceId: string;
}): Promise<string> {
  const extension = resolveExtension(file);
  if (!extension) {
    throw new Error("Choisissez une image PNG, JPG, JPEG ou WebP.");
  }
  if (file.size > MAX_LOGO_BYTES) {
    throw new Error("Le logo ne doit pas dépasser 2 Mo.");
  }

  const path = `${userId}/${workspaceId}/logo.${extension}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from("logos").upload(path, file, {
    contentType: file.type || `image/${extension === "jpg" ? "jpeg" : extension}`,
    upsert: true,
    cacheControl: "3600"
  });
  if (error) throw error;

  const { data } = supabase.storage.from("logos").getPublicUrl(path);
  return data.publicUrl;
}

export function logoPathFromUrl(url: string | null | undefined) {
  if (!url) return null;
  const match = url.match(/\/storage\/v1\/object\/public\/logos\/(.+)$/);
  if (!match) return null;
  return decodeURIComponent(match[1].split("?")[0]);
}

/** Suppression best-effort de l'ancien fichier (ou du logo retiré). */
export async function removeWorkspaceLogo(url: string | null | undefined) {
  const path = logoPathFromUrl(url);
  if (!path) return;
  const { error } = await createClient().storage.from("logos").remove([path]);
  if (error) throw error;
}
