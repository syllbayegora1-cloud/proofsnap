import Link from "next/link";

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="ProofSnap — accueil">
      <span className="brand-mark" aria-hidden="true">P</span>
      <span className="brand-word">ProofSnap</span>
    </Link>
  );
}
