# ProofSnap

ProofSnap collecte des témoignages clients via un lien public, permet de les modérer et d'exporter une carte PNG.

## Installation
1. Crée un projet Supabase distinct de tout autre projet.
2. Exécute `supabase/schema.sql` dans SQL Editor.
3. Copie `.env.example` vers `.env.local` et renseigne les clés Supabase du nouveau projet.
4. `npm install` puis `npm run dev`.
5. Déploie sur Vercel en ajoutant les mêmes variables d'environnement.

## Offre Pro — 5 000 FCFA / mois (SaasPay)
- Paiement Mobile Money (Wave, Orange Money) & carte via SaasPay.
- Avantages : témoignages illimités, suppression de la mention « Propulsé par ProofSnap », mur d'amour et widget illimités.
- `NEXT_PUBLIC_PRO_PAYMENT_URL` contient le lien de checkout SaasPay. Le bouton « Passer en Pro » ajoute automatiquement `?email=<email>` pour le rapprochement du paiement.
- Webhook : `POST /api/webhooks/saaspay`, protégé par `SAASPAY_WEBHOOK_SECRET` (headers `x-saaspay-signature`, `x-webhook-secret` ou `Authorization: Bearer …`).
- À la confirmation du paiement, le webhook retrouve l'utilisateur par e-mail et active son espace (`is_pro`, `pro_since`, `last_payment_ref`) avec la clé serveur `SUPABASE_SERVICE_ROLE_KEY`.

## Fonctionnalités
- Inscription / connexion par e-mail et mot de passe.
- Création automatique d'un espace.
- Lien public `/r/slug` pour collecter des témoignages.
- Mur d'amour public `/w/slug` et widget intégrable `/embed/slug`.
- Modération (en attente, approuvé, masqué).
- Export PNG de témoignages approuvés.
- Personnalisation (nom, message d'accueil, couleur, logo).
- RLS sur les données et stockage Supabase.

Ne réutilise pas les identifiants d'un autre projet Supabase.
