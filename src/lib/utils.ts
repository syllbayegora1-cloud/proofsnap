export const FREE_PLAN_LIMIT = 5;
export const DEFAULT_BRAND_COLOR = "#10b981";
export const DEFAULT_WELCOME_MESSAGE =
  "Votre retour aide cette activité à s’améliorer et permet à d’autres personnes de faire le bon choix.";

/** Offre Pro (SaasPay). */
export const PRO_PRICE_LABEL = "5 000 FCFA";
export const PRO_PRICE_PERIOD = "/ mois";
export const PRO_PAYMENT_METHODS =
  "Paiement Mobile Money (Wave, Orange Money) & Carte via SaasPay";
export const PRO_BENEFITS = [
  "Témoignages illimités",
  "Suppression de la mention « Propulsé par ProofSnap »",
  "Mur d’amour et widget illimités"
] as const;

export function makeSlug(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 36) || "mon-espace";
}

export function siteUrl(path = "") {
  const base =
    process.env.NEXT_PUBLIC_APP_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");
  return `${base.replace(/\/$/, "")}${path}`;
}

export function publicUrl(slug: string) {
  return siteUrl(`/r/${slug}`);
}

export function wallUrl(slug: string) {
  return siteUrl(`/w/${slug}`);
}

export function embedUrl(slug: string) {
  return siteUrl(`/embed/${slug}`);
}

/**
 * URL de paiement SaasPay avec l'e-mail du client pré-rempli.
 * Permet à SaasPay de rapprocher automatiquement le paiement du bon espace.
 */
export function proCheckoutUrl(email?: string | null, explicitBase?: string) {
  const base = explicitBase ?? process.env.NEXT_PUBLIC_PRO_PAYMENT_URL ?? "";
  const trimmed = base.trim();
  if (!trimmed) return "";
  if (!email) return trimmed;
  const separator = trimmed.includes("?") ? "&" : "?";
  return `${trimmed}${separator}email=${encodeURIComponent(email)}`;
}

export function storagePublicUrl(bucket: string, path: string | null | undefined) {
  if (!path) return null;
  if (/^https?:\/\//i.test(path)) return path;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${path}`;
}

export function safeBrandColor(color: string | null | undefined) {
  return color && /^#[0-9a-f]{6}$/i.test(color) ? color : DEFAULT_BRAND_COLOR;
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export function formatMonthYear(value: string) {
  try {
    return new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(new Date(value));
  } catch {
    return "";
  }
}


/** Selects the higher-contrast foreground for the configured brand color. */
export function brandTextColor(color: string) {
  const safe = safeBrandColor(color);
  const channels = [1, 3, 5].map((offset) => {
    const value = Number.parseInt(safe.slice(offset, offset + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  const whiteContrast = 1.05 / (luminance + 0.05);
  const darkContrast = (luminance + 0.05) / 0.05;
  return whiteContrast >= darkContrast ? "#ffffff" : "#102019";
}
