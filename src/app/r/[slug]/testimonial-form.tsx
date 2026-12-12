"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ImagePlus, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { uploadPublicAvatar } from "@/lib/avatar";

export function PublicTestimonialForm({
  workspaceId,
  workspaceSlug,
  limitReached
}: {
  workspaceId: string;
  workspaceSlug: string;
  limitReached: boolean;
}) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [content, setContent] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [limitHit, setLimitHit] = useState(limitReached);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const supabase = createClient();
      let avatarPath: string | null = null;
      if (file) avatarPath = await uploadPublicAvatar(file);
      const { error: insertError } = await supabase.from("testimonials").insert({
        workspace_id: workspaceId,
        rating,
        customer_name: name.trim(),
        customer_role: role.trim() || null,
        company: company.trim() || null,
        content: content.trim(),
        avatar_path: avatarPath,
        status: "pending"
      });
      if (insertError) throw insertError;
      setDone(true);
    } catch (caught) {
      const failure = caught as { message?: unknown; details?: unknown; code?: unknown };
      const message = typeof failure?.message === "string" ? failure.message : "";
      const details = typeof failure?.details === "string" ? failure.details : "";
      const code = typeof failure?.code === "string" ? failure.code : "";
      const hitLimit =
        code === "23514" ||
        /enforce_free_testimonial_limit|limite de 5|plan gratuit|free testimonial limit/i.test(
          `${message} ${details}`
        );

      if (hitLimit) {
        setLimitHit(true);
      } else {
        setError(message || "Une erreur est survenue. Réessayez dans un instant.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (limitHit) {
    return (
      <section className="collect-card" role="status">
        <div className="notice notice-warn">
          Merci de votre intérêt pour cet espace. Il a atteint sa limite de 5 témoignages
          sur le plan gratuit. Le propriétaire peut passer en Pro pour continuer à
          recevoir de nouveaux avis.
        </div>
        <div className="wall-actions" style={{ marginTop: 18 }}>
          <Link className="button button-primary" href={`/w/${workspaceSlug}`}>
            Voir les avis existants
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  if (done) {
    return (
      <section className="success-card" role="status">
        <div className="success-icon"><CheckCircle2 size={28} aria-hidden="true" /></div>
        <h2>Merci pour votre témoignage !</h2>
        <p>
          Votre avis a bien été envoyé. Il sera visible sur le mur d’amour après
          validation par l’équipe.
        </p>
        <div className="wall-actions">
          <Link className="button button-primary" href={`/w/${workspaceSlug}`}>
            Découvrir le mur d’amour
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </section>
    );
  }

  return (
    <form className="collect-card" onSubmit={submit} aria-busy={busy}>
      <div className="form-section">
        <div className="form-step-head">
          <span className="form-step" aria-hidden="true">1</span>
          <div>
            <p className="form-step-title">Votre note</p>
            <p className="form-step-sub">Quel niveau de satisfaction gardez-vous de cette expérience ?</p>
          </div>
        </div>
        <div className="rating" role="radiogroup" aria-label="Votre note sur 5" onMouseLeave={() => setHoverRating(0)}>
          {[1, 2, 3, 4, 5].map((value) => {
            const active = value <= (hoverRating || rating);
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={rating === value}
                aria-label={`${value} étoile${value > 1 ? "s" : ""} sur 5`}
                className={`rating-star${active ? " active" : ""}`}
                onMouseEnter={() => setHoverRating(value)}
                onFocus={() => setHoverRating(value)}
                onBlur={() => setHoverRating(0)}
                onClick={() => setRating(value)}
              >
                ★
              </button>
            );
          })}
        </div>
      </div>

      <div className="form-section">
        <div className="form-step-head">
          <span className="form-step" aria-hidden="true">2</span>
          <div>
            <p className="form-step-title">Votre témoignage</p>
            <p className="form-step-sub">Une phrase sincère suffit. Les détails aident les autres à se décider.</p>
          </div>
        </div>
        <div className="field" style={{ marginBottom: 0 }}>
          <label htmlFor="review-content" className="sr-only">Votre témoignage</label>
          <textarea
            id="review-content"
            required
            minLength={12}
            maxLength={1000}
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Racontez votre expérience : ce qui vous a plu, le service, la qualité…"
          />
          <span className="char-count">{content.length} / 1000</span>
        </div>
      </div>

      <div className="form-section">
        <div className="form-step-head">
          <span className="form-step" aria-hidden="true">3</span>
          <div>
            <p className="form-step-title">Qui êtes-vous ?</p>
            <p className="form-step-sub">Votre nom apparaîtra sous le témoignage. Les autres champs sont facultatifs.</p>
          </div>
        </div>
        <div className="form-grid">
          <div className="field">
            <label htmlFor="review-name">Votre nom</label>
            <input
              id="review-name"
              required
              maxLength={80}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Prénom et nom"
              autoComplete="name"
            />
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="review-role">Votre fonction</label>
              <input
                id="review-role"
                maxLength={80}
                value={role}
                onChange={(event) => setRole(event.target.value)}
                placeholder="Ex. Entrepreneure"
                autoComplete="organization-title"
              />
            </div>
            <div className="field">
              <label htmlFor="review-company">Entreprise</label>
              <input
                id="review-company"
                maxLength={80}
                value={company}
                onChange={(event) => setCompany(event.target.value)}
                placeholder="Ex. Atelier Awa"
                autoComplete="organization"
              />
            </div>
          </div>
          <div className="field">
            <span className="field-label">Photo <span className="muted" style={{ fontWeight: 500 }}>(facultatif)</span></span>
            <label className="upload-field" htmlFor="review-photo">
              <span className="upload-icon"><ImagePlus size={17} aria-hidden="true" /></span>
              <span>
                <strong>{file ? file.name : "Ajouter une photo"}</strong>
                <small>PNG, JPG ou WebP · compressée automatiquement</small>
              </span>
              <input
                id="review-photo"
                type="file"
                accept="image/*"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
              />
            </label>
          </div>
        </div>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <button className="button button-primary button-full" disabled={busy}>
        {busy ? <><Loader2 className="spin" size={16} aria-hidden="true" /> Envoi en cours…</> : "Envoyer mon témoignage"}
      </button>
      <p className="field-hint" style={{ textAlign: "center", marginTop: 10 }}>
        Votre avis sera publié après validation par l’équipe.
      </p>
    </form>
  );
}
