"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Stars } from "@/components/public/stars";

const testimonials = [
  {
    quote:
      "Une équipe à l’écoute, un service rapide et un résultat qui dépasse ce que j’imaginais. Je recommande sans hésiter.",
    name: "Aminata Diallo",
    role: "Fondatrice · Atelier Awa",
    initials: "AD",
    rating: 5
  },
  {
    quote:
      "J’ai commandé pour ma boutique et tout a été livré dans les délais. La qualité est vraiment au rendez-vous.",
    name: "Mamadou Sarr",
    role: "Gérant · Sarr Market",
    initials: "MS",
    rating: 5
  },
  {
    quote:
      "Un accompagnement humain et professionnel. Mes clients me parlent encore de la qualité du service.",
    name: "Fatou Ndiaye",
    role: "Cliente fidèle depuis 2 ans",
    initials: "FN",
    rating: 5
  }
];

export function HeroPreview() {
  const [index, setIndex] = useState(0);
  const current = testimonials[index];

  function go(offset: number) {
    setIndex((value) => (value + offset + testimonials.length) % testimonials.length);
  }

  return (
    <div className="hero-visual">
      <div className="hero-preview">
        <div className="preview-window">
          <div className="preview-bar">
            <div className="preview-workspace">
              <span className="preview-logo" aria-hidden="true">BA</span>
              <div>
                <strong>Boutique Awa</strong>
                <small>Espace d’avis clients</small>
              </div>
            </div>
            <span className="preview-chip">Mur d’amour</span>
          </div>

          <div className="preview-body">
            <article className="preview-card" key={index} aria-live="polite">
              <Stars rating={current.rating} className="preview-stars" />
              <p className="preview-quote">“{current.quote}”</p>
              <div className="preview-person">
                <span className="avatar" aria-hidden="true">{current.initials}</span>
                <div>
                  <strong>{current.name}</strong>
                  <small>{current.role}</small>
                </div>
              </div>
            </article>

            <div className="preview-controls">
              <div className="preview-dots" aria-label="Choisir un témoignage">
                {testimonials.map((item, dotIndex) => (
                  <button
                    key={item.name}
                    type="button"
                    className={`preview-dot${dotIndex === index ? " active" : ""}`}
                    aria-label={`Afficher le témoignage de ${item.name}`}
                    aria-pressed={dotIndex === index}
                    onClick={() => setIndex(dotIndex)}
                  />
                ))}
              </div>
              <div className="row" style={{ gap: 6 }}>
                <button type="button" className="button button-secondary button-icon" aria-label="Témoignage précédent" onClick={() => go(-1)}>
                  <ChevronLeft size={16} />
                </button>
                <button type="button" className="button button-secondary button-icon" aria-label="Témoignage suivant" onClick={() => go(1)}>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="preview-mini-grid" aria-hidden="true">
              {testimonials
                .filter((_, itemIndex) => itemIndex !== index)
                .slice(0, 2)
                .map((item) => (
                  <div className="preview-mini-card" key={item.name}>
                    <Stars rating={item.rating} className="preview-stars" />
                    <p>{item.quote}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
        <p className="preview-brandline">Propulsé par <strong>ProofSnap</strong></p>
      </div>
    </div>
  );
}
