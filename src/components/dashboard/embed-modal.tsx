"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Code2, Copy, X } from "lucide-react";

export function EmbedModal({
  open,
  onClose,
  slug,
  workspaceName
}: {
  open: boolean;
  onClose: () => void;
  slug: string;
  workspaceName: string;
}) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");

  const code = useMemo(() => {
    if (typeof window === "undefined") return "";
    const origin = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
    const src = `${origin.replace(/\/$/, "")}/embed/${slug}`;
    return `<iframe\n  src="${src}"\n  title="Témoignages de ${workspaceName}"\n  width="100%"\n  height="520"\n  style="border:0;border-radius:16px;display:block"\n  loading="lazy"\n></iframe>`;
  }, [slug, workspaceName]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setCopied(false);
      setCopyError("");
    }
  }, [open]);

  if (!open) return null;

  async function copyCode() {
    setCopyError("");
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopyError("La copie automatique est bloquée. Sélectionnez le code manuellement.");
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="embed-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <div>
            <h2 className="modal-title" id="embed-modal-title">Intégrer sur mon site</h2>
            <p className="modal-sub">
              Collez ce code dans votre site pour afficher vos témoignages approuvés.
              Le widget s’adapte à la largeur disponible.
            </p>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Fermer">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">
          <div className="embed-preview">
            <iframe src={`/embed/${slug}`} title={`Aperçu des témoignages de ${workspaceName}`} />
          </div>
          <code className="code-block">{code}</code>
          <div className="modal-actions">
            <button type="button" className={`button button-primary${copied ? " is-copied" : ""}`} onClick={copyCode} aria-live="polite">
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              {copied ? "Code copié ✓" : "Copier le code HTML"}
            </button>
            <button type="button" className="button button-secondary" onClick={onClose}>
              Fermer
            </button>
          </div>
          {copyError && <p className="form-error" style={{ marginTop: 12 }}>{copyError}</p>}
          <p className="integration-hint">
            <Code2 size={15} aria-hidden="true" />
            Astuce : ajustez la hauteur de l’iframe (520px par défaut) selon l’espace
            disponible sur votre site.
          </p>
        </div>
      </div>
    </div>
  );
}
