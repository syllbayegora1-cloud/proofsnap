import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ProofSnap — Des témoignages qui inspirent confiance",
    template: "%s · ProofSnap"
  },
  description:
    "Collectez, gérez et partagez facilement les témoignages de vos clients. Un lien, un mur d’amour et un widget pour inspirer confiance.",
  applicationName: "ProofSnap",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://proofsnap.example"),
  openGraph: {
    title: "ProofSnap — Des témoignages qui inspirent confiance",
    description:
      "Collectez des avis clients avec un simple lien et transformez-les en preuve sociale élégante.",
    type: "website",
    locale: "fr_FR",
    siteName: "ProofSnap"
  },
  robots: { index: true, follow: true }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#C94C18"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
