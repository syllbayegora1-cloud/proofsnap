"use client";

import { useEffect, useState, type ReactNode } from "react";
import { proCheckoutUrl } from "@/lib/utils";

/**
 * Lien « Passer en Pro » : récupère l'URL SaasPay avec l'e-mail de l'utilisateur
 * connecté (via une route serveur légère) pour le rapprochement du paiement.
 */
export function ProUpgradeLink({
  className = "button button-primary button-full",
  fallbackHref = "/signup",
  children
}: {
  className?: string;
  fallbackHref?: string;
  children: ReactNode;
}) {
  const [href, setHref] = useState(() => proCheckoutUrl() || fallbackHref);

  useEffect(() => {
    let active = true;
    fetch("/api/pro/checkout-url", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { url?: string | null } | null) => {
        if (!active || !data?.url) return;
        setHref(data.url);
      })
      .catch(() => {
        // Sans session, le lien de base reste valable.
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <a className={className} href={href} rel="noreferrer">
      {children}
    </a>
  );
}
