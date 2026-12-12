"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BadgeCheck,
  Code2,
  Crown,
  ExternalLink,
  Heart,
  Link2,
  MessageSquareQuote,
  Palette,
  RefreshCw,
  Settings2,
  Sparkles,
  Wallet
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Testimonial, Workspace } from "@/types/database";
import {
  FREE_PLAN_LIMIT,
  PRO_BENEFITS,
  PRO_PAYMENT_METHODS,
  PRO_PRICE_LABEL,
  PRO_PRICE_PERIOD,
  embedUrl,
  proCheckoutUrl,
  publicUrl,
  wallUrl
} from "@/lib/utils";
import { Brand } from "@/components/brand";
import { EmbedModal } from "@/components/dashboard/embed-modal";
import { SettingsPanel } from "@/components/dashboard/settings-panel";
import { TestimonialCard } from "./testimonial-card";

type TabKey = "temoignages" | "personnalisation" | "integration";
type CopyKey = "collect" | "wall" | "embed";

const tabs: Array<{ key: TabKey; label: string; icon: typeof Heart }> = [
  { key: "temoignages", label: "Témoignages", icon: MessageSquareQuote },
  { key: "personnalisation", label: "Personnalisation", icon: Palette },
  { key: "integration", label: "Intégration", icon: Code2 }
];

export function DashboardClient({
  workspace: initialWorkspace,
  testimonials: initialTestimonials,
  email
}: {
  workspace: Workspace;
  testimonials: Testimonial[];
  email: string;
}) {
  const router = useRouter();
  const [workspace, setWorkspace] = useState(initialWorkspace);
  const [items, setItems] = useState(initialTestimonials);
  const [tab, setTab] = useState<TabKey>("temoignages");
  const [embedOpen, setEmbedOpen] = useState(false);
  const [copied, setCopied] = useState<CopyKey | null>(null);
  const [error, setError] = useState("");
  const [links, setLinks] = useState({
    collect: `/r/${initialWorkspace.slug}`,
    wall: `/w/${initialWorkspace.slug}`,
    embed: `/embed/${initialWorkspace.slug}`
  });

  useEffect(() => {
    setWorkspace(initialWorkspace);
  }, [initialWorkspace]);

  useEffect(() => {
    setItems(initialTestimonials);
  }, [initialTestimonials]);

  useEffect(() => {
    setLinks({
      collect: publicUrl(workspace.slug),
      wall: wallUrl(workspace.slug),
      embed: embedUrl(workspace.slug)
    });
  }, [workspace.slug]);

  async function copy(value: string, key: CopyKey) {
    setError("");
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1900);
    } catch {
      setError("Copie impossible dans ce navigateur. Sélectionnez le lien manuellement.");
    }
  }

  async function changeStatus(id: string, next: "approved" | "hidden") {
    setError("");
    const { error: updateError } = await createClient()
      .from("testimonials")
      .update({ status: next })
      .eq("id", id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    setItems((old) => old.map((item) => (item.id === id ? { ...item, status: next } : item)));
  }

  async function logout() {
    await createClient().auth.signOut();
    router.replace("/");
    router.refresh();
  }

  function handleSaved(updated: Workspace) {
    setWorkspace(updated);
    router.refresh();
  }

  const pending = items.filter((item) => item.status === "pending");
  const approved = items.filter((item) => item.status === "approved");
  const hidden = items.filter((item) => item.status === "hidden");
  const used = items.length;
  const remaining = Math.max(0, FREE_PLAN_LIMIT - used);

  return (
    <>
      <header className="dash-header">
        <div className="container dash-header-inner">
          <Brand />
          <div className="dash-header-actions">
            {workspace.is_pro ? (
              <span className="plan-chip plan-chip-pro"><Crown size={12} aria-hidden="true" /> Pro</span>
            ) : (
              <span className="plan-chip">Gratuit</span>
            )}
            <span className="dash-email">{email}</span>
            <button className="button button-ghost button-small" onClick={logout}>
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <main className="container dash-shell">
        <div className="dash-heading">
          <div>
            <span className="eyebrow">
              <Sparkles size={13} aria-hidden="true" />
              Tableau de bord
            </span>
            <h1 className="dash-title">{workspace.name}</h1>
            <p className="dash-sub">Gérez vos témoignages et faites briller votre preuve sociale.</p>
          </div>
          <div className="dash-heading-actions">
            <button className="button button-secondary" onClick={() => setEmbedOpen(true)}>
              <Code2 size={16} aria-hidden="true" />
              Intégrer sur mon site
            </button>
            <button className="button button-primary" onClick={() => router.refresh()}>
              <RefreshCw size={16} aria-hidden="true" />
              Actualiser
            </button>
          </div>
        </div>

        <nav className="tabs" aria-label="Sections du tableau de bord">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                className={`tab${tab === item.key ? " active" : ""}`}
                aria-current={tab === item.key ? "page" : undefined}
                onClick={() => setTab(item.key)}
              >
                <Icon size={15} aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="dash-layout">
          <div className="dash-main">
            {tab === "temoignages" && (
              <>
                <section className="panel">
                  <div className="panel-head">
                    <div>
                      <h2 className="panel-title">Vos liens publics</h2>
                      <p className="panel-lead">
                        Partagez votre page de collecte et votre mur d’amour où vous voulez.
                      </p>
                    </div>
                  </div>
                  <div className="link-grid">
                    <PublicLinkCard
                      icon={Link2}
                      title="Page de collecte"
                      description="Le lien à envoyer à vos clients pour recevoir un avis."
                      value={links.collect}
                      copied={copied === "collect"}
                      onCopy={() => copy(links.collect, "collect")}
                      onOpen={links.collect}
                      openLabel="Ouvrir"
                    />
                    <PublicLinkCard
                      icon={Heart}
                      title="Mur d’amour"
                      description="Tous vos avis approuvés, réunis dans une page élégante."
                      value={links.wall}
                      copied={copied === "wall"}
                      onCopy={() => copy(links.wall, "wall")}
                      onOpen={links.wall}
                      openLabel="Voir le mur"
                    />
                  </div>
                </section>

                <div className="stats">
                  <div className="stat">
                    <span className="stat-value">{items.length}</span>
                    <span className="stat-label">Témoignages reçus</span>
                  </div>
                  <div className="stat stat-accent">
                    <span className="stat-value">{pending.length}</span>
                    <span className="stat-label">En attente</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">{approved.length}</span>
                    <span className="stat-label">Publiés</span>
                  </div>
                </div>

                <section className="section-block">
                  <div className="section-block-head">
                    <h2 className="section-block-title">À modérer</h2>
                    <span className="count-chip">{pending.length}</span>
                  </div>
                  {pending.length === 0 ? (
                    <div className="empty-state">
                      Aucun nouveau témoignage pour le moment. Vos prochains avis arriveront ici.
                    </div>
                  ) : (
                    <div className="list">
                      {pending.map((item) => (
                        <TestimonialCard
                          key={item.id}
                          item={item}
                          editable
                          onStatus={(status) => changeStatus(item.id, status)}
                        />
                      ))}
                    </div>
                  )}
                </section>

                <section className="section-block">
                  <div className="section-block-head">
                    <h2 className="section-block-title">Témoignages publiés</h2>
                    <span className="count-chip">{approved.length}</span>
                  </div>
                  {approved.length === 0 ? (
                    <div className="empty-state">
                      Les témoignages approuvés apparaîtront ici et sur votre mur d’amour.
                    </div>
                  ) : (
                    <div className="list">
                      {approved.map((item) => (
                        <TestimonialCard
                          key={item.id}
                          item={item}
                          editable
                          onStatus={(status) => changeStatus(item.id, status)}
                        />
                      ))}
                    </div>
                  )}
                </section>

                {hidden.length > 0 && (
                  <section className="section-block">
                    <div className="section-block-head">
                      <h2 className="section-block-title">Avis masqués</h2>
                      <span className="count-chip">{hidden.length}</span>
                    </div>
                    <div className="list">
                      {hidden.map((item) => (
                        <TestimonialCard
                          key={item.id}
                          item={item}
                          editable
                          onStatus={(status) => changeStatus(item.id, status)}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}

            {tab === "personnalisation" && (
              <SettingsPanel workspace={workspace} onSaved={handleSaved} />
            )}

            {tab === "integration" && (
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h2 className="panel-title">Intégrer vos témoignages</h2>
                    <p className="panel-lead">
                      Affichez votre mur d’avis directement sur votre site, sans quitter
                      votre univers graphique.
                    </p>
                  </div>
                  <span className="badge"><Code2 size={12} aria-hidden="true" /> Widget</span>
                </div>
                <div className="link-card">
                  <div className="link-card-head"><Code2 size={16} aria-hidden="true" /> Code d’intégration</div>
                  <p>
                    Le widget affiche uniquement vos témoignages approuvés. Il est
                    transparent et s’adapte à la largeur de son conteneur.
                  </p>
                  <div className="linkbox">
                    <code>{links.embed}</code>
                    <button
                      type="button"
                      className={`button button-secondary button-small copy-button${copied === "embed" ? " is-copied" : ""}`}
                      aria-live="polite"
                      onClick={() => copy(links.embed, "embed")}
                    >
                      {copied === "embed" ? "Copié ✓" : "Copier l’URL"}
                    </button>
                  </div>
                  <div className="wall-actions" style={{ justifyContent: "flex-start", marginTop: 14 }}>
                    <button className="button button-primary" onClick={() => setEmbedOpen(true)}>
                      <Code2 size={15} aria-hidden="true" />
                      Aperçu et code HTML
                    </button>
                    <a className="button button-secondary" href={links.embed} target="_blank" rel="noreferrer">
                      <ExternalLink size={15} aria-hidden="true" />
                      Ouvrir le widget
                    </a>
                  </div>
                </div>
                <div className="notice" style={{ marginTop: 14 }}>
                  Le badge « Propulsé par ProofSnap » est masqué automatiquement pour les
                  espaces Pro. {workspace.is_pro ? "Votre widget est déjà sans signature." : "Passez en Pro pour retirer la signature."}
                </div>
              </section>
            )}
          </div>

          <aside className="dash-aside">
            <PlanCard
              isPro={workspace.is_pro}
              used={used}
              remaining={remaining}
              email={email}
              onUpgradeHref={process.env.NEXT_PUBLIC_PRO_PAYMENT_URL}
            />
            <section className="panel">
              <div className="row" style={{ gap: 8 }}>
                <BadgeCheck size={17} aria-hidden="true" style={{ color: "var(--brand)" }} />
                <h2 className="panel-title" style={{ fontSize: "0.95rem" }}>Conseil du jour</h2>
              </div>
              <p className="panel-lead" style={{ marginTop: 8 }}>
                Après une prestation réussie, envoyez votre lien de collecte dans les 24
                heures : c’est le moment où vos clients sont les plus enthousiastes.
              </p>
              <button className="button button-soft button-full" style={{ marginTop: 14 }} onClick={() => copy(links.wall, "wall")}>
                <Heart size={15} aria-hidden="true" />
                {copied === "wall" ? "Lien copié ✓" : "Copier mon mur d’amour"}
              </button>
            </section>
          </aside>
        </div>
      </main>

      <EmbedModal
        open={embedOpen}
        onClose={() => setEmbedOpen(false)}
        slug={workspace.slug}
        workspaceName={workspace.name}
      />
    </>
  );
}

function PublicLinkCard({
  icon: Icon,
  title,
  description,
  value,
  copied,
  onCopy,
  onOpen,
  openLabel
}: {
  icon: typeof Link2;
  title: string;
  description: string;
  value: string;
  copied: boolean;
  onCopy: () => void;
  onOpen: string;
  openLabel: string;
}) {
  return (
    <div className="link-card">
      <div className="link-card-head"><Icon size={15} aria-hidden="true" /> {title}</div>
      <p>{description}</p>
      <div className="linkbox">
        <code>{value}</code>
        <button type="button" className={`button button-secondary button-small copy-button${copied ? " is-copied" : ""}`} onClick={onCopy} aria-live="polite">
          {copied ? "Copié ✓" : "Copier"}
        </button>
      </div>
      <a
        className="row"
        href={onOpen}
        target="_blank"
        rel="noreferrer"
        style={{ marginTop: 9, gap: 5, color: "var(--brand-ink)", fontSize: 12, fontWeight: 600 }}
      >
        {openLabel}
        <ArrowUpRight size={13} aria-hidden="true" />
      </a>
    </div>
  );
}

function PlanCard({
  isPro,
  used,
  remaining,
  email,
  onUpgradeHref
}: {
  isPro: boolean;
  used: number;
  remaining: number;
  email?: string;
  onUpgradeHref?: string;
}) {
  if (isPro) {
    return (
      <section className="plan-card plan-card-pro">
        <div className="plan-card-head">
          <span className="plan-name">Plan actuel</span>
          <Crown size={18} aria-hidden="true" />
        </div>
        <p className="plan-price">
          {PRO_PRICE_LABEL} <small>{PRO_PRICE_PERIOD}</small>
        </p>
        <p className="plan-note">Votre abonnement Pro est actif. Merci de soutenir ProofSnap.</p>
        <ul className="plan-features">
          {PRO_BENEFITS.map((benefit) => (
            <li key={benefit}>
              <BadgeCheck size={14} aria-hidden="true" /> {benefit}
            </li>
          ))}
        </ul>
        <p className="plan-payment" style={{ color: "rgba(255, 255, 255, 0.6)" }}>
          <Wallet size={13} aria-hidden="true" />
          Renouvellement via SaasPay.
        </p>
      </section>
    );
  }

  const ratio = Math.min(100, (used / FREE_PLAN_LIMIT) * 100);
  const full = used >= FREE_PLAN_LIMIT;
  const checkoutHref = proCheckoutUrl(email, onUpgradeHref);

  return (
    <section className="plan-card">
      <div className="plan-card-head">
        <span className="plan-name">Plan Gratuit</span>
        <Settings2 size={17} aria-hidden="true" style={{ color: "var(--muted)" }} />
      </div>
      <p className="plan-price">{used} <small>/ {FREE_PLAN_LIMIT} témoignages</small></p>
      <p className="plan-note">
        {full
          ? "Vous avez atteint la limite gratuite. Passez en Pro pour continuer à collecter."
          : `Il vous reste ${remaining} témoignage${remaining > 1 ? "s" : ""} sur le plan gratuit.`}
      </p>
      <div className="usage" aria-label={`${used} témoignages utilisés sur ${FREE_PLAN_LIMIT}`}>
        <div className="usage-label">
          <span>Témoignages utilisés</span>
          <span>{used} / {FREE_PLAN_LIMIT}</span>
        </div>
        <div className="progress">
          <div className={`progress-bar${full ? " is-full" : ""}`} style={{ width: `${ratio}%` }} />
        </div>
      </div>

      <div className="upgrade-offer">
        <p className="upgrade-price">
          {PRO_PRICE_LABEL} <small>{PRO_PRICE_PERIOD}</small>
        </p>
        <ul className="upgrade-benefits">
          {PRO_BENEFITS.map((benefit) => (
            <li key={benefit}>
              <BadgeCheck size={13} aria-hidden="true" /> {benefit}
            </li>
          ))}
        </ul>
        <p className="plan-payment">
          <Wallet size={13} aria-hidden="true" />
          {PRO_PAYMENT_METHODS}
        </p>
        {checkoutHref ? (
          <a className="button button-primary button-full upgrade-button" href={checkoutHref}>
            <Crown size={15} aria-hidden="true" />
            Passer en Pro
          </a>
        ) : (
          <button className="button button-primary button-full upgrade-button" disabled title="Lien de paiement non configuré">
            <Crown size={15} aria-hidden="true" />
            Passer en Pro
          </button>
        )}
        <p className="field-hint" style={{ marginTop: 8, textAlign: "center" }}>
          {checkoutHref
            ? "Paiement sécurisé, sans engagement."
            : "NEXT_PUBLIC_PRO_PAYMENT_URL n’est pas configurée."}
        </p>
      </div>
    </section>
  );
}
