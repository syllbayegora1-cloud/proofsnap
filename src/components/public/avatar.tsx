import { initials, storagePublicUrl } from "@/lib/utils";

export function PublicAvatar({
  name,
  avatarPath,
  className = "avatar"
}: {
  name: string;
  avatarPath?: string | null;
  className?: string;
}) {
  const src = storagePublicUrl("avatars", avatarPath);
  return (
    <span className={className} aria-hidden={src ? undefined : true}>
      {src ? <img src={src} alt={name} loading="lazy" /> : initials(name)}
    </span>
  );
}
