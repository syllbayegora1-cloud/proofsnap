import Link from "next/link";
import { Brand } from "@/components/brand";

export default function Home() {
  return <>
    <header className="container nav"><Brand/><nav className="nav-links"><a href="#fonctionnalites">Fonctionnalités</a><Link href="/login">Connexion</Link><Link className="button button-green" href="/signup">Créer mon espace</Link></nav></header>
    <main>
      <section className="hero"><div className="container"><span className="eyebrow">LA PREUVE SOCIALE, ENFIN SIMPLE</span><h1>Les avis de vos clients deviennent votre <span>meilleur argument.</span></h1><p>Collectez des témoignages avec un simple lien, choisissez ceux que vous souhaitez afficher et partagez-les en image.</p><div className="hero-actions"><Link className="button button-green" href="/signup">Commencer gratuitement</Link><a className="button button-light" href="#demo">Voir un exemple</a></div></div></section>
      <section className="section" id="fonctionnalites"><div className="container"><h2>Tout pour valoriser la confiance</h2><p className="section-lead">Un espace simple pour recevoir, valider et transformer les retours de vos clients en contenus partageables.</p><div className="feature-grid">
        <article className="feature"><div className="feature-icon">🔗</div><h3>Un lien à partager</h3><p>Envoyez votre page de collecte à vos clients par WhatsApp, e-mail ou vos réseaux.</p></article>
        <article className="feature"><div className="feature-icon">✓</div><h3>Vous gardez le contrôle</h3><p>Chaque témoignage arrive en attente. Vous choisissez ce qui sera publié.</p></article>
        <article className="feature"><div className="feature-icon">▧</div><h3>Export en image</h3><p>Créez une image PNG nette pour partager vos meilleurs avis.</p></article>
      </div></div></section>
      <section className="section" id="demo"><div className="container"><h2>Un aperçu du résultat</h2><p className="section-lead">Une présentation claire, prête à être partagée.</p><div className="demo"><div className="demo-card"><div className="stars">★★★★★</div><blockquote>“Une équipe sérieuse, un service rapide et un résultat au-delà de mes attentes.”</blockquote><div className="person"><div className="avatar">A</div><div><strong>Amadou Ndiaye</strong><small>Client satisfait</small></div></div></div></div></div></section>
      <section className="section"><div className="container" style={{textAlign:"center"}}><h2>Prêt à faire parler vos clients ?</h2><p className="section-lead">Créez votre espace et partagez votre premier lien de collecte.</p><Link className="button button-green" href="/signup">Créer mon espace gratuitement</Link></div></section>
    </main>
    <footer className="footer"><div className="container">© {new Date().getFullYear()} ProofSnap. Simplement, la confiance.</div></footer>
  </>;
}
