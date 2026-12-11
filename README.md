# ProofSnap

ProofSnap collecte des témoignages clients via un lien public, permet de les modérer et d'exporter une carte PNG.

## Installation
1. Crée un projet Supabase distinct de tout autre projet.
2. Exécute `supabase/schema.sql` dans SQL Editor.
3. Copie `.env.example` vers `.env.local` et renseigne les clés Supabase du nouveau projet.
4. `npm install` puis `npm run dev`.
5. Déploie sur Vercel en ajoutant les mêmes variables d'environnement.

Le plan gratuit dépend des quotas gratuits de Supabase et Vercel. Aucun fournisseur de paiement n'est intégré par défaut : `NEXT_PUBLIC_PRO_PAYMENT_URL` peut contenir un lien de paiement externe.

## Fonctionnalités
- Inscription / connexion par e-mail et mot de passe.
- Création automatique d'un espace.
- Lien public `/r/slug` pour collecter des témoignages.
- Modération (en attente, approuvé, masqué).
- Export PNG de témoignages approuvés.
- Compression d'images côté navigateur en WebP.
- RLS sur les données et stockage Supabase.

Ne réutilise pas les identifiants d'un autre projet Supabase.
