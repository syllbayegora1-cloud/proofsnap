"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ExternalLink, ImagePlus, Loader2, Save, Trash2 } from "lucide-react";
import type { Workspace } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { removeWorkspaceLogo, uploadWorkspaceLogo } from "@/lib/logo";
import {
  DEFAULT_WELCOME_MESSAGE,
  initials,
  safeBrandColor,
  storagePublicUrl
} from "@/lib/utils";

const presets = ["#0f8a62", "#2563eb", "#7c3aed", "#db2777", "#ea580c", "#0f172a"];

export function SettingsPanel({
  workspace,
  onSaved
}: {
  workspace: Workspace;
  onSaved: (workspace: Workspace) => void;
}) {
  const [name, setName] = useState(workspace.name);
  const [welcome, setWelcome] = useState(workspace.welcome_message || DEFAULT_WELCOME_MESSAGE);
  const [color, setColor] = useState(safeBrandColor(workspace.brand_color));
  const [logoPath, setLogoPath] = useState<string | null>(workspace.logo_url);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const logo = preview || storagePublicUrl("logos", logoPath);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setSuccess("");

    const cleanName = name.trim();
    const cleanWelcome = welcome.trim();
    const cleanColor = color.trim().toLowerCase();

    if (cleanName.length < 1 || cleanName.length > 60) {
      setError("Le nom de l’espace doit contenir entre 1 et 60 caractères.");
      setBusy(false);
      return;
    }
    if (cleanWelcome.length < 1 || cleanWelcome.length > 280) {
      setError("Le message d’accueil doit contenir entre 1 et 280 caractères.");
      setBusy(false);
      return;
    }
    if (!/^#[0-9a-f]{6}$/i.test(cleanColor)) {
      setError("La couleur doit être au format hexadécimal, par exemple #0f8a62.");
      setBusy(false);
      return;
    }

    let uploadedPath: string | null = null;
    let nextLogo = logoPath;

    try {
      if (file) {
        uploadedPath = await uploadWorkspaceLogo({
          file,
          userId: workspace.owner_id,
          workspaceId: workspace.id
        });
        nextLogo = uploadedPath;
      }

      const { data, error: updateError } = await createClient()
        .from("workspaces")
        .update({
          name: cleanName,
          welcome_message: cleanWelcome,
          brand_color: cleanColor,
          logo_url: nextLogo
        })
        .eq("id", workspace.id)
        .select("*")
        .single();

      if (updateError) throw updateError;

      if (logoPath && logoPath !== nextLogo) {
        try {
          await removeWorkspaceLogo(logoPath);
        } catch {
          // Le nettoyage du ancien fichier n'est pas bloquant.
        }
      }

      setLogoPath(nextLogo);
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      setSuccess("Personnalisation enregistrée.");
      onSaved(data);
    } catch (caught) {
      if (uploadedPath && uploadedPath !== logoPath) {
        try {
          await removeWorkspaceLogo(uploadedPath);
        } catch {
          // Nettoyage best-effort.
        }
      }
      setError(caught instanceof Error ? caught.message : "Impossible d’enregistrer les paramètres.");
    } finally {
      setBusy(false);
    }
  }

  function removeLogo() {
    setFile(null);
    setLogoPath(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  return (
    <div className="settings-layout">
      <form className="settings-card" onSubmit={save} aria-busy={busy}>
        <div className="panel-head">
          <div>
            <h2 className="panel-title">Personnalisation de l’espace</h2>
            <p className="panel-lead">
              Ces éléments s’appliquent à votre page de collecte, à votre mur d’amour et
              au widget intégrable.
            </p>
          </div>
          <Link
            className="button button-secondary button-small"
            href={`/r/${workspace.slug}`}
            target="_blank"
            rel="noreferrer"
          >
            <ExternalLink size={14} aria-hidden="true" />
            Aperçu
          </Link>
        </div>

        <div className="field">
          <label htmlFor="settings-name">Nom de l’espace</label>
          <input
            id="settings-name"
            required
            maxLength={60}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex. Boutique Awa"
          />
        </div>

        <div className="field">
          <label htmlFor="settings-welcome">Message d’accueil</label>
          <textarea
            id="settings-welcome"
            required
            maxLength={280}
            value={welcome}
            onChange={(event) => setWelcome(event.target.value)}
            placeholder="Expliquez à vos clients pourquoi leur avis compte."
            style={{ minHeight: 96 }}
          />
          <span className="char-count">{welcome.length} / 280</span>
        </div>

        <div className="field">
          <span className="field-label">Couleur principale</span>
          <div className="color-row">
            <input
              aria-label="Choisir une couleur"
              type="color"
              className="color-input"
              value={color}
              onChange={(event) => setColor(event.target.value)}
            />
            <input
              aria-label="Code couleur hexadécimal"
              className="input color-text"
              maxLength={7}
              value={color}
              onChange={(event) => setColor(event.target.value)}
            />
            <div className="swatches" aria-label="Couleurs suggérées">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  className={`swatch${preset.toLowerCase() === color.toLowerCase() ? " active" : ""}`}
                  style={{ background: preset }}
                  aria-label={`Utiliser la couleur ${preset}`}
                  onClick={() => setColor(preset)}
                />
              ))}
            </div>
          </div>
          <span className="field-hint">
            Utilisée pour les boutons, les étoiles actives et les accents de vos pages publiques.
          </span>
        </div>

        <div className="field">
          <span className="field-label">Logo</span>
          <div className="logo-upload">
            <div className="logo-preview">
              {logo ? (
                <img src={logo} alt="Aperçu du logo" />
              ) : (
                <span style={{ fontWeight: 600 }}>{initials(name || workspace.name)}</span>
              )}
            </div>
            <div>
              <label className="button button-secondary button-small" htmlFor="settings-logo">
                <ImagePlus size={14} aria-hidden="true" />
                {logoPath || file ? "Remplacer le logo" : "Ajouter un logo"}
              </label>
              <input
                ref={fileInput}
                id="settings-logo"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                hidden
                onChange={(event) => setFile(event.target.files?.[0] || null)}
              />
              {(logoPath || file) && (
                <button type="button" className="button button-ghost button-small" onClick={removeLogo}>
                  <Trash2 size={14} aria-hidden="true" />
                  Retirer
                </button>
              )}
              <p className="field-hint" style={{ marginTop: 5 }}>
                PNG, JPG ou WebP. 2 Mo maximum.
              </p>
            </div>
          </div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {success && <p className="form-success" role="status">{success}</p>}

        <div className="settings-actions">
          <button className="button button-primary" disabled={busy}>
            {busy ? <><Loader2 className="spin" size={15} aria-hidden="true" /> Enregistrement…</> : <><Save size={15} aria-hidden="true" /> Enregistrer les modifications</>}
          </button>
        </div>
      </form>

      <aside className="settings-preview" aria-label="Aperçu de votre page publique">
        <div className="preview-mini" style={{ "--brand": color } as React.CSSProperties}>
          <div className="preview-mini-head">
            <span className="preview-mini-logo">
              {logo ? <img src={logo} alt="" /> : initials(name || workspace.name)}
            </span>
            <div>
              <strong>{name || workspace.name}</strong>
              <small>Page de collecte</small>
            </div>
          </div>
          <div className="preview-mini-body">
            <h4>Comment s’est passée votre expérience ?</h4>
            <p>{welcome || DEFAULT_WELCOME_MESSAGE}</p>
            <div className="preview-mini-stars">★★★★★</div>
            <div className="preview-mini-input" />
            <div className="preview-mini-button">Envoyer mon témoignage</div>
          </div>
        </div>
        <p className="field-hint" style={{ marginTop: 10, textAlign: "center" }}>
          Aperçu en direct
        </p>
      </aside>
    </div>
  );
}
