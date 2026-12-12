import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { DEFAULT_WELCOME_MESSAGE, FREE_PLAN_LIMIT, brandTextColor, initials, safeBrandColor, storagePublicUrl } from "@/lib/utils";
import { PoweredBy } from "@/components/public/powered-by";
import { PublicTestimonialForm } from "./testimonial-form";

export default async function PublicReviewPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_workspace_by_slug", {
    requested_slug: slug
  });
  const workspace = data?.[0];
  if (error || !workspace) notFound();

  const brand = safeBrandColor(workspace.brand_color);
  const logo = storagePublicUrl("logos", workspace.logo_url);
  const welcome = workspace.welcome_message?.trim() || DEFAULT_WELCOME_MESSAGE;
  const testimonialCount =
    typeof workspace.testimonial_count === "number" ? workspace.testimonial_count : 0;
  const limitReached = workspace.is_pro !== true && testimonialCount >= FREE_PLAN_LIMIT;

  return (
    <main className="public-shell" style={{ "--brand": brand, "--brand-on": brandTextColor(brand) } as CSSProperties}>
      <div className="public-bg" aria-hidden="true" />
      <div className="container public-container">
        <header className="public-header">
          <Link href={`/w/${workspace.slug}`} className="workspace-id" aria-label={`Voir le mur d’amour de ${workspace.name}`}>
            {logo ? (
              <img className="workspace-logo-img" src={logo} alt={`Logo de ${workspace.name}`} />
            ) : (
              <span className="workspace-logo-mark" aria-hidden="true">{initials(workspace.name)}</span>
            )}
            <span className="workspace-name">{workspace.name}</span>
          </Link>
          <Link href={`/w/${workspace.slug}`} className="button button-secondary button-small">
            Voir le mur
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </header>

        <section className="collect-hero">
          <span className="collect-kicker">
            <Sparkles size={13} aria-hidden="true" />
            Votre avis compte vraiment
          </span>
          <h1 className="collect-title">
            Comment s’est passée votre expérience avec <span>{workspace.name}</span> ?
          </h1>
          <p className="collect-lead">{welcome}</p>
        </section>

        <PublicTestimonialForm
          workspaceId={workspace.id}
          workspaceSlug={workspace.slug}
          limitReached={limitReached}
        />

        <PoweredBy isPro={workspace.is_pro} />
      </div>
    </main>
  );
}
