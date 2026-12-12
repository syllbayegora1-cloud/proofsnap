import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Heart, MessageSquareQuote } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { brandTextColor, formatMonthYear, initials, safeBrandColor, storagePublicUrl } from "@/lib/utils";
import { PoweredBy } from "@/components/public/powered-by";
import { PublicAvatar } from "@/components/public/avatar";
import { Stars } from "@/components/public/stars";
import type { PublicWallTestimonial } from "@/types/database";

export default async function PublicWallPage({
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
  const logo = storagePublicUrl("logos", wall.logo_url);

  return (
    <main className="public-shell wall-shell" style={{ "--brand": brand, "--brand-on": brandTextColor(brand) } as CSSProperties}>
      <div className="container wall-container">
        <header className="wall-header">
          <Link href={`/w/${wall.slug}`} className="workspace-id">
            {logo ? (
              <img className="workspace-logo-img" src={logo} alt={`Logo de ${wall.name}`} />
            ) : (
              <span className="workspace-logo-mark" aria-hidden="true">{initials(wall.name)}</span>
            )}
            <span className="workspace-name">{wall.name}</span>
          </Link>
          <Link href={`/r/${wall.slug}`} className="button button-primary button-small">
            Laisser un avis
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </header>

        <section className="wall-hero">
          <span className="eyebrow">
            <Heart size={13} aria-hidden="true" />
            Mur d’amour
          </span>
          <h1 className="wall-title">
            Ils parlent de <span>{wall.name}</span>
          </h1>
          <p className="wall-lead">
            Des retours authentiques, publiés avec leur accord. Parcourez les expériences
            de celles et ceux qui nous ont fait confiance.
          </p>
          <div className="wall-actions">
            <Link href={`/r/${wall.slug}`} className="button button-primary">
              <MessageSquareQuote size={16} aria-hidden="true" />
              Partager mon expérience
            </Link>
            <span className="badge">
              {testimonials.length} avis approuvé{testimonials.length > 1 ? "s" : ""}
            </span>
          </div>
        </section>

        {testimonials.length === 0 ? (
          <section className="panel wall-empty">
            <div className="success-icon" style={{ marginBottom: 14 }}>
              <Heart size={24} aria-hidden="true" />
            </div>
            <h2 style={{ fontSize: "1.25rem", marginBottom: 8 }}>Le mur attend son premier avis</h2>
            <p className="muted">
              Les témoignages approuvés apparaîtront ici. Soyez la première personne à
              partager son expérience.
            </p>
            <div className="wall-actions">
              <Link href={`/r/${wall.slug}`} className="button button-primary">
                Laisser un avis
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </section>
        ) : (
          <div className="wall-grid">
            {testimonials.map((item) => (
              <article className="wall-card" key={item.id}>
                <div className="wall-card-head">
                  <Stars rating={item.rating} className="wall-stars" />
                  <span className="wall-date">{formatMonthYear(item.created_at)}</span>
                </div>
                <p className="wall-quote">“{item.content}”</p>
                <div className="wall-person">
                  <PublicAvatar name={item.customer_name} avatarPath={item.avatar_path} />
                  <div className="person-meta">
                    <strong>{item.customer_name}</strong>
                    <small>{[item.customer_role, item.company].filter(Boolean).join(" · ")}</small>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <PoweredBy isPro={wall.is_pro === true} />
      </div>
    </main>
  );
}
