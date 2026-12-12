import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import { Brand } from "@/components/brand";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="auth-shell">
      <aside className="auth-aside">
        <Brand />
        <div className="auth-aside-inner">
          <span className="eyebrow eyebrow-dark">
            <Sparkles size={13} aria-hidden="true" />
            Heureux de vous revoir
          </span>
          <h2 className="auth-aside-title">Vos meilleurs avis méritent d’être vus.</h2>
          <p>
            Retrouvez votre espace, modérez les nouveaux témoignages et partagez votre
            mur d’amour en quelques clics.
          </p>
          <ul className="auth-points">
            <li><Check size={16} aria-hidden="true" /> Un tableau de bord clair et rapide</li>
            <li><Check size={16} aria-hidden="true" /> Vos liens de collecte toujours à portée de main</li>
            <li><Check size={16} aria-hidden="true" /> Un espace à l’image de votre activité</li>
          </ul>
        </div>
        <p className="auth-aside-note">ProofSnap · La preuve sociale, simplement.</p>
      </aside>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="auth-mobile-brand"><Brand /></div>
          <h1 className="auth-title">Content de vous revoir</h1>
          <p className="auth-lead">Connectez-vous pour gérer vos témoignages clients.</p>
          <LoginForm />
          <p className="auth-switch">
            Pas encore de compte ? <Link href="/signup">Créer un espace gratuit</Link>
          </p>
        </div>
        <Link href="/" className="auth-back">← Retour à l’accueil</Link>
      </section>
    </main>
  );
}
