import Link from "next/link";
import {
  ArrowRight,
  Check,
  Code2,
  Heart,
  Layers,
  Link2,
  MessageSquareQuote,
  Palette,
  ShieldCheck,
  Sparkles,
  Wallet
} from "lucide-react";
import { Brand } from "@/components/brand";
import { Stars } from "@/components/public/stars";
import { ProUpgradeLink } from "@/components/pro-upgrade-link";
import {
  PRO_BENEFITS,
  PRO_PAYMENT_METHODS,
  PRO_PRICE_LABEL,
  PRO_PRICE_PERIOD
} from "@/lib/utils";

const wallSamples = [
  {
    text: "Un service impeccable du début à la fin. Je reviendrai sans hésiter.",
    name: "Mariam C.",
    role: "Cliente · Conakry",
    rating: 5
  },
  {
    text: "Enfin une boutique qui répond vite et qui tient ses promesses. Merci pour tout.",
    name: "Ibrahima S.",
    role: "Entrepreneur",
    rating: 5
  },
  {
    text: "La qualité est là, l’accueil aussi. Mes amies ont adoré leur commande.",
    name: "Aïcha B.",
    role: "Cliente fidèle · Abidjan",
    rating: 5
  },
  {
    text: "Une expérience simple et rassurante. Je recommande cette équipe à tous mes proches.",
    name: "Moussa K.",
    role: "Client · Dakar",
    rating: 5
  }
];

export default function Home() {
  return (
    <>
      <header className="site-header">
        <div className="container nav">
          <Brand />
          <nav className="nav-links" aria-label="Navigation principale">
            <a href="#fonctionnalites" className="nav-hide">Fonctionnalités</a>
            <a href="#mur" className="nav-hide">Mur d’amour</a>
            <a href="#tarifs" className="nav-hide">Tarifs</a>
            <Link href="/login">Mon espace</Link>
            <Link className="button button-primary button-small" href="/signup">
              Créer mon espace
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="container hero-inner">
            <div className="hero-copy">
              <span className="eyebrow">
                <Sparkles size={13} aria-hidden="true" />
                La preuve sociale, simplement
              </span>
              <h1 className="hero-title">
                Vos clients disent du bien de vous. <span>Montrez-le.</span>
              </h1>
              <p className="hero-lead">
                Collectez des témoignages avec un simple lien, choisissez les meilleurs
                et transformez-les en mur d’amour prêt à inspirer confiance.
              </p>
              <div className="hero-actions">
                <Link className="button button-primary" href="/signup">
                  Commencer gratuitement
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
                <a className="button button-secondary" href="#apercu">
                  Voir un aperçu
                </a>
              </div>
              <div className="hero-meta">
                <span><Check size={14} aria-hidden="true" /> 5 témoignages offerts</span>
                <span><Check size={14} aria-hidden="true" /> Sans carte bancaire</span>
                <span><Check size={14} aria-hidden="true" /> Prêt en 2 minutes</span>
              </div>
            </div>
            <div id="apercu" className="hero-photo-wrap">
              <div
                className="hero-photo"
                role="img"
                aria-label="Commerçante souriante dans sa boutique de tissus wax"
              >
                <span className="hero-photo-note">
                  <span className="hero-photo-stars" aria-hidden="true">★★★★★</span>
                  <span>« Une équipe à l’écoute, un résultat qui dépasse mes attentes. »</span>
                  <strong>Aminata D. · Atelier Awa</strong>
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="section" id="fonctionnalites">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Tout est pensé pour vous</span>
              <h2 className="section-title">De l’avis client à la confiance partagée</h2>
              <p className="section-lead">
                Une expérience simple pour vous, agréable pour vos clients, et
                convaincante pour vos futurs acheteurs.
              </p>
            </div>
            <div className="feature-grid">
              <article className="feature-card">
                <div className="icon-tile"><Link2 size={20} aria-hidden="true" /></div>
                <h3>Un lien, zéro friction</h3>
                <p>
                  Partagez votre page de collecte par WhatsApp, e-mail ou sur vos réseaux.
                  Vos clients laissent un avis en moins d’une minute.
                </p>
              </article>
              <article className="feature-card">
                <div className="icon-tile"><ShieldCheck size={20} aria-hidden="true" /></div>
                <h3>Vous gardez le contrôle</h3>
                <p>
                  Chaque témoignage arrive en attente. Vous approuvez, masquez ou mettez
                  en avant uniquement ce qui vous ressemble.
                </p>
              </article>
              <article className="feature-card">
                <div className="icon-tile"><Palette size={20} aria-hidden="true" /></div>
                <h3>À votre image</h3>
                <p>
                  Logo, couleur principale et message d’accueil : votre espace reprend
                  votre identité sur chaque page publique.
                </p>
              </article>
              <article className="feature-card">
                <div className="icon-tile"><Layers size={20} aria-hidden="true" /></div>
                <h3>Un mur d’amour élégant</h3>
                <p>
                  Tous vos avis approuvés réunis dans une grille responsive, prête à être
                  partagée avec votre audience.
                </p>
              </article>
              <article className="feature-card">
                <div className="icon-tile"><Code2 size={20} aria-hidden="true" /></div>
                <h3>Intégrable partout</h3>
                <p>
                  Copiez un extrait HTML et affichez vos témoignages directement sur votre
                  site, dans une iframe discrète et responsive.
                </p>
              </article>
              <article className="feature-card">
                <div className="icon-tile"><MessageSquareQuote size={20} aria-hidden="true" /></div>
                <h3>Prêt à partager</h3>
                <p>
                  Exportez une carte PNG nette pour vos stories, vos publications ou vos
                  présentations commerciales.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="section section-soft" id="mur">
          <div className="container wall-showcase">
            <div className="wall-showcase-copy">
              <span className="eyebrow">Mur d’amour</span>
              <h2 className="section-title" style={{ marginTop: 14 }}>
                Rassemblez vos meilleurs avis au même endroit
              </h2>
              <p>
                Une page publique, douce et moderne, qui donne envie de vous faire
                confiance. Vos clients peuvent laisser un avis directement depuis le mur.
              </p>
              <ul className="check-list">
                <li><Check size={16} aria-hidden="true" /> Notes, photos et initiales de vos clients</li>
                <li><Check size={16} aria-hidden="true" /> Grille Masonry responsive sur mobile et desktop</li>
                <li><Check size={16} aria-hidden="true" /> Votre logo et votre couleur, appliqués automatiquement</li>
              </ul>
              <div className="hero-actions" style={{ justifyContent: "flex-start", marginTop: 24 }}>
                <Link className="button button-primary" href="/signup">
                  Créer mon mur d’amour
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="wall-mock" aria-label="Exemple de mur d’amour">
              {wallSamples.map((item, index) => (
                <article className="mock-card" key={item.name}>
                  <Stars rating={item.rating} className="mock-stars" />
                  <p className="mock-text">“{item.text}”</p>
                  <div className="mock-person">
                    <span className="avatar" aria-hidden="true">
                      {item.name.charAt(0)}
                    </span>
                    <div>
                      <strong>{item.name}</strong>
                      <small>{item.role}</small>
                    </div>
                  </div>
                  {index === 0 && (
                    <div style={{ marginTop: 12, color: "#a5b2aa", fontSize: 11, fontWeight: 500 }}>
                      Propulsé par ProofSnap
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="etapes">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Comment ça marche</span>
              <h2 className="section-title">Trois étapes, aucune complication</h2>
            </div>
            <div className="steps">
              <article className="step-card">
                <span className="step-number">1</span>
                <h3>Créez votre espace</h3>
                <p>Votre page de collecte est générée automatiquement avec un lien unique.</p>
              </article>
              <article className="step-card">
                <span className="step-number">2</span>
                <h3>Partagez votre lien</h3>
                <p>Envoyez-le à vos clients après une commande, une prestation ou un achat.</p>
              </article>
              <article className="step-card">
                <span className="step-number">3</span>
                <h3>Publiez les meilleurs avis</h3>
                <p>Approuvez les témoignages et retrouvez-les sur votre mur d’amour et votre site.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="section section-soft" id="tarifs">
          <div className="container">
            <div className="section-head">
              <span className="eyebrow">Des plans clairs</span>
              <h2 className="section-title">Commencez gratuitement, passez en Pro quand vous êtes prêt</h2>
              <p className="section-lead">
                Le plan gratuit vous permet de valider le concept. Le plan Pro lève les limites.
              </p>
            </div>
            <div className="pricing-grid">
              <article className="price-card">
                <h3 className="price-name">Gratuit</h3>
                <div className="price-value">0 FCFA <span>pour toujours</span></div>
                <ul className="price-list">
                  <li><Check size={16} aria-hidden="true" /> 5 témoignages</li>
                  <li><Check size={16} aria-hidden="true" /> Page de collecte personnalisable</li>
                  <li><Check size={16} aria-hidden="true" /> Mur d’amour public</li>
                  <li><Check size={16} aria-hidden="true" /> Signature ProofSnap discrète</li>
                </ul>
                <Link className="button button-secondary button-full" href="/signup">Commencer gratuitement</Link>
              </article>
              <article className="price-card price-card-pro">
                <span className="price-badge">Recommandé</span>
                <h3 className="price-name">Pro</h3>
                <div className="price-value">
                  {PRO_PRICE_LABEL} <span>{PRO_PRICE_PERIOD}</span>
                </div>
                <ul className="price-list">
                  {PRO_BENEFITS.map((benefit) => (
                    <li key={benefit}>
                      <Check size={16} aria-hidden="true" /> {benefit}
                    </li>
                  ))}
                  <li><Check size={16} aria-hidden="true" /> Logo et couleur personnalisés</li>
                </ul>
                <ProUpgradeLink className="button button-primary button-full" fallbackHref="/signup">
                  Passer en Pro
                  <ArrowRight size={16} aria-hidden="true" />
                </ProUpgradeLink>
                <p className="price-payment">
                  <Wallet size={14} aria-hidden="true" />
                  {PRO_PAYMENT_METHODS}
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="cta-band">
          <div className="container">
            <div className="cta-inner">
              <span className="eyebrow eyebrow-dark">
                <Heart size={13} aria-hidden="true" />
                Vos clients sont votre meilleure publicité
              </span>
              <h2 style={{ marginTop: 18 }}>Prêt à transformer vos avis en confiance ?</h2>
              <p>
                Créez votre espace, partagez votre lien et laissez vos clients parler
                pour vous.
              </p>
              <Link className="button button-secondary" href="/signup">
                Créer mon espace gratuitement
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <Brand />
              <p>La preuve sociale, simplement. Collectez, choisissez et partagez les avis qui comptent.</p>
            </div>
            <nav className="footer-links" aria-label="Liens de pied de page">
              <a href="#fonctionnalites">Fonctionnalités</a>
              <a href="#mur">Mur d’amour</a>
              <a href="#tarifs">Tarifs</a>
              <Link href="/login">Mon espace</Link>
              <Link href="/signup">Créer un espace</Link>
            </nav>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} ProofSnap. Fait avec soin pour les équipes qui aiment leurs clients.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
