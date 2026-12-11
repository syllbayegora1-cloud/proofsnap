import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ProofSnap — Des témoignages qui inspirent confiance",
  description: "Collectez, gérez et partagez facilement les témoignages de vos clients.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://proofsnap.example")
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
