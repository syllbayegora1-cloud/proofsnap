import Link from "next/link";

export function PoweredBy({ isPro }: { isPro: boolean }) {
  if (isPro) return null;
  return (
    <p className="powered-by">
      <Link href="/" aria-label="Découvrir ProofSnap">
        Propulsé par <strong>ProofSnap</strong>
      </Link>
    </p>
  );
}
