"use client";

import { useRef, useState } from "react";
import { Check, Download, EyeOff, Loader2 } from "lucide-react";
import type { Testimonial } from "@/types/database";
import { storagePublicUrl } from "@/lib/utils";
import { exportTestimonialPng } from "@/lib/export-testimonial-png";
import { Stars } from "@/components/public/stars";

const statusLabels: Record<Testimonial["status"], string> = {
  pending: "En attente",
  approved: "Approuvé",
  hidden: "Masqué"
};

export function TestimonialCard({
  item,
  editable = false,
  onStatus
}: {
  item: Testimonial;
  editable?: boolean;
  onStatus?: (status: "approved" | "hidden") => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  const avatar = storagePublicUrl("avatars", item.avatar_path);

  async function exportCard() {
    if (!cardRef.current) return;
    setBusy(true);
    try {
      await exportTestimonialPng(
        cardRef.current,
        `temoignage-${item.customer_name.toLowerCase().replace(/\s+/g, "-")}.png`
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="testimonial-wrap">
      <div className="testimonial-card" ref={cardRef}>
        <div className="testimonial-top">
          <Stars rating={item.rating} />
          <span className={`testimonial-status status-${item.status}`}>
            {statusLabels[item.status]}
          </span>
        </div>
        <p className="quote">“{item.content}”</p>
        <div className="person">
          <span className="avatar" aria-hidden="true">
            {avatar ? <img src={avatar} alt="" loading="lazy" /> : item.customer_name.trim().charAt(0).toUpperCase()}
          </span>
          <div className="person-meta">
            <strong>{item.customer_name}</strong>
            <small>{[item.customer_role, item.company].filter(Boolean).join(" · ")}</small>
          </div>
        </div>
        <div className="card-brand">ProofSnap</div>
      </div>
      <div className="card-actions">
        <button className="button button-secondary button-small" onClick={exportCard} disabled={busy}>
          {busy ? <Loader2 className="spin" size={14} aria-hidden="true" /> : <Download size={14} aria-hidden="true" />}
          {busy ? "Export…" : "Exporter PNG"}
        </button>
        {editable && onStatus && item.status !== "approved" && (
          <button className="button button-soft button-small" onClick={() => onStatus("approved")}>
            <Check size={14} aria-hidden="true" />
            Approuver
          </button>
        )}
        {editable && onStatus && item.status !== "hidden" && (
          <button className="button button-ghost button-small" onClick={() => onStatus("hidden")}>
            <EyeOff size={14} aria-hidden="true" />
            Masquer
          </button>
        )}
      </div>
    </article>
  );
}
