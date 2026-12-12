import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { brandTextColor, safeBrandColor } from "@/lib/utils";
import { PublicAvatar } from "@/components/public/avatar";
import { Stars } from "@/components/public/stars";
import type { PublicWallTestimonial } from "@/types/database";

export default async function EmbedPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_wall_by_slug", {
    requested_slug: slug
  });

  const wall = data?.[0];
  if (error || !wall) notFound();

  const testimonials: PublicWallTestimonial[] = Array.isArray(wall.testimonials)
    ? wall.testimonials
    : [];
  const brand = safeBrandColor(wall.brand_color);

  return (
    <main className="embed-root" style={{ "--brand": brand, "--brand-on": brandTextColor(brand) } as CSSProperties}>
      <style>{`html,body{background:transparent!important;margin:0!important;padding:0!important;width:100%!important;max-width:100%!important;overflow-x:hidden!important}#__next{width:100%;max-width:100%;overflow-x:hidden}`}</style>
      {testimonials.length === 0 ? (
        <div className="embed-empty">
          Les témoignages de {wall.name} apparaîtront ici après validation.
        </div>
      ) : (
        <div className="embed-grid">
          {testimonials.map((item) => (
            <article className="embed-card" key={item.id}>
              <Stars rating={item.rating} className="embed-stars" />
              <p className="embed-quote">“{item.content}”</p>
              <div className="embed-person">
                <PublicAvatar name={item.customer_name} avatarPath={item.avatar_path} />
                <div>
                  <strong>{item.customer_name}</strong>
                  <small>{[item.customer_role, item.company].filter(Boolean).join(" · ")}</small>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
      {wall.is_pro !== true && (
        <p className="embed-powered">
          <Link href="/" target="_blank" rel="noreferrer">
            Propulsé par <strong>ProofSnap</strong>
          </Link>
        </p>
      )}
    </main>
  );
}
