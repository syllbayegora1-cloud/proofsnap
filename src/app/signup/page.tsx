import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Brand } from "@/components/brand";
import { SignupForm } from "./signup-form";

export default function SignupPage() {
  return (
    <main className="auth-shell">
      <aside className="auth-aside">
        <Brand />
        <div className="auth-aside-inner">
          <span className="eyebrow eyebrow-dark">
            <Sparkles size={13} aria-hidden="true" />
            Votre espace en 2 minutes
          </span>
          <h2 className="auth-aside-title">Votre premier témoignage est à quelques minutes.</h2>
          <p>
            Créez votre page de collecte, partagez votre lien et laissez vos clients
            raconter leur expérience. C’est gratuit pour commencer.
          </p>
          <ul className="auth-points">
            <li><Check size={16} aria-hidden="true" /> 5 témoignages offerts, sans carte bancaire</li>
            <li><Check size={16} aria-hidden="true" /> Une page publique à votre image</li>
            <li><Check size={16} aria-hidden="true" /> Un mur d’amour prêt à partager</li>
          </ul>
        </div>
        <p className="auth-aside-note">ProofSnap · La preuve sociale, simplement.</p>
      </aside>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand"><Brand /></div>
          <h1 className="auth-title">Créez votre espace</h1>
          <p className="auth-lead">Commencez à collecter vos témoignages clients dès aujourd’hui.</p>
          <SignupForm />
          <p className="auth-switch">
            Déjà inscrit ? <Link href="/login">Se connecter</Link>
          </p>
        </div>
        <Link href="/" className="auth-back">← Retour à l’accueil</Link>
      </section>
    </main>
  );
}
