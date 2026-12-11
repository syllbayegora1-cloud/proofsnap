"use client";
import { useRef, useState } from "react";
import type { Testimonial } from "@/types/database";
import { exportTestimonialPng } from "@/lib/export-testimonial-png";

export function TestimonialCard({ item, editable = false, onStatus }: {
  item: Testimonial; editable?: boolean; onStatus?: (status: "approved" | "hidden") => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [busy, setBusy] = useState(false);
  async function exportCard() {
    if (!cardRef.current) return;
    setBusy(true);
    try { await exportTestimonialPng(cardRef.current, `temoignage-${item.customer_name.toLowerCase().replace(/\s+/g, "-")}.png`); }
    finally { setBusy(false); }
  }
  return <article className="testimonial-wrap">
    <div className="testimonial-card" ref={cardRef}>
      <div className="stars">{"★".repeat(item.rating)}<span>{"★".repeat(5-item.rating)}</span></div>
      <p className="quote">“{item.content}”</p>
      <div className="person">
        <div className="avatar">{item.customer_name.trim().charAt(0).toUpperCase()}</div>
        <div><strong>{item.customer_name}</strong><small>{[item.customer_role, item.company].filter(Boolean).join(" · ")}</small></div>
      </div>
      <div className="card-brand">ProofSnap</div>
    </div>
    <div className="card-actions">
      <button className="button button-light" onClick={exportCard} disabled={busy}>{busy ? "Export…" : "Exporter PNG"}</button>
      {editable && onStatus && <><button className="button button-green" onClick={() => onStatus("approved")}>Approuver</button><button className="button button-quiet" onClick={() => onStatus("hidden")}>Masquer</button></>}
    </div>
  </article>;
}
