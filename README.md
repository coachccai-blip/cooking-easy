# Cooking Easy

Site de démo présentant 5 recettes maison simples, expliquées pas à pas : ingrédients, étapes, temps et astuces. Pensé d'abord pour le téléphone posé sur le plan de travail.

**Stack :** Next.js 15 (App Router, export statique) · TypeScript · Tailwind CSS 4 · Zod · Vitest. Aucune base de données : les recettes sont des fichiers JSON.

## Fonctionnalités

- Accueil : cartes cliquables, filtres par catégorie et durée (cumulables), recherche en direct par nom ou ingrédient (sans tenir compte des accents ni des majuscules), état « aucun résultat ».
- Page recette : bandeau d'infos, portions ajustables (1 à 12) avec arrondis lisibles, ingrédients groupés à cocher, étapes à cocher, minuteur par étape (son, vibration, alerte visuelle), astuces, recettes associées, données structurées schema.org `Recipe`.
- Mode cuisine : garde l'écran allumé (Wake Lock API) et agrandit le texte des étapes.
- Impression : version A4 sans en-tête ni boutons (1 à 2 pages).
- Mémoire locale : portions et cases cochées conservées par recette (localStorage), bouton « Recommencer ».

## Bruitages, animations et gamification

- **Sons** synthétisés en direct (Web Audio, aucun fichier) : « bloop » à chaque ingrédient coché, carillon qui monte d'une note à chaque étape validée, arpège quand tous les ingrédients sont prêts, fanfare de fin, petits sons sur les portions, les onglets et le mode cuisine, alarme en carillon pour les minuteurs. Bouton 🔊/🔇 dans la barre d'outils de la recette (choix mémorisé). L'alarme des minuteurs sonne même en mode muet.
- **Vibrations** légères sur Android à chaque validation.
- **Animations** : coche qui se trace, case qui rebondit avec une onde, étincelles et bulles « Bravo ! », texte barré en fondu, étape en cours qui « respire », barre de progression scintillante, défilement automatique vers l'étape suivante, cartes en cascade sur l'accueil.
- **Fin de recette** : explosion de confettis (canvas maison, sans bibliothèque), fenêtre « Bravo, chef ! » avec trophée, temps passé et nombre de réussites ; badge « 🏆 Réussie » sur la carte de la recette.
- Respecte le réglage système « réduire les animations ».

Fichiers : `lib/sons.ts`, `lib/effets.ts`, `lib/reussites.ts`, `components/Celebration.tsx`, `components/BoutonSon.tsx`, `components/BadgeReussite.tsx`, animations dans `app/globals.css`.

## Application installable (PWA)

Le site s'installe comme une application sur iPhone, iPad et Android : icône sur l'écran d'accueil, plein écran, et fonctionnement **hors connexion**.

- **Android / Chrome / Edge** : bandeau « Installer » en haut du site (invite native du navigateur), ou menu ⋮ → « Installer l'application ».
- **iPhone / iPad** : Safari n'a pas d'invite automatique ; le bouton « Installer » affiche le mode d'emploi (Partager → « Sur l'écran d'accueil » → Ajouter). Les mêmes instructions sont sur la page À propos.
- Le bandeau peut être fermé (il ne revient pas avant 30 jours) et disparaît une fois l'app installée.

Fichiers concernés : `app/manifest.ts` (manifeste), `public/icons/` et `app/apple-icon.png` (icônes, dont versions « maskable » pour Android), `components/InstallationApp.tsx` (enregistrement du service worker et bandeau), `scripts/generer-service-worker.mjs` (génère `out/sw.js` après chaque build : tout le site est mis en cache, les pages sont servies réseau d'abord puis cache, les fichiers statiques cache d'abord).

Le service worker n'est actif qu'en production (`npm run build`), pas avec `npm run dev`.

## Lancer le projet

Prérequis : Node.js 20 ou plus.

```bash
npm install
```

```bash
npm run dev
```

Le site est alors sur http://localhost:3000.

Autres commandes :

| Commande         | Rôle                                                   |
| ---------------- | ------------------------------------------------------ |
| `npm run build`  | Génère le site statique dans `out/`                    |
| `npm start`      | Sert le dossier `out/` en local                        |
| `npm test`       | Tests unitaires (portions, arrondis, filtres, données) |
| `npm run lint`   | ESLint                                                 |
| `npm run format` | Prettier                                               |

## Ajouter une recette

1. Créez `content/recettes/<slug>.json` (le nom du fichier doit être égal au `slug`). Partez d'un fichier existant.
2. Déposez la photo du plat dans `assets/photos/` (PNG ou JPEG, 4:3 conseillé, ex. `mon-plat.png`) et indiquez dans `image` le chemin `/images/photos/mon-plat.jpg`, avec un texte alternatif dans `imageAlt`. Une photo d'ingrédient se déclare de la même façon dans le champ `image` de l'ingrédient (et une photo d'étape dans `image` / `imageAlt` de l'étape).
3. C'est tout : la recette apparaît sur l'accueil et sa page est générée au prochain build. Aucun code à modifier.

Le build échoue avec un message clair si un champ obligatoire manque ou est mal formé (validation Zod, voir `lib/schema.ts`).

Points utiles du format :

- Temps en minutes. Le temps total = préparation + cuisson ; `tempsRepos` (facultatif) s'affiche à part.
- `quantite: null` = « selon le goût ». `unite: null` = sans unité (œufs, gousses…).
- `nom` est la forme plurielle ou générale ; `nomSingulier` (facultatif) sert quand la quantité vaut 1 ou moins.
- `groupe` regroupe les ingrédients (« Pour la pâte »…).
- Une étape avec `"minuteur": true` et une `dureeMinutes` affiche un bouton « Lancer un minuteur ».

## Structure

```
app/                 pages (accueil, recettes/[slug], a-propos, 404)
components/          CarteRecette, Filtres, ListeIngredients, ListeEtapes, SelecteurPortions, Minuteur…
content/recettes/    une recette par fichier JSON
lib/                 schéma Zod, chargement des recettes, fonctions pures (portions, filtres)
public/              logo (les photos web y sont générées)
tests/               tests Vitest
assets/              logo et photos originales en haute définition
scripts/             optimisation des photos, génération du service worker
```

## Déploiement sur GitHub Pages

Le workflow `.github/workflows/deploy.yml` vérifie (lint, formatage, tests) et construit le site à chaque push. Sur la branche `main`, il le publie sur GitHub Pages.

Une seule fois : dans **Settings → Pages** du dépôt, choisir **Source : GitHub Actions**.

Le site est alors publié sur `https://<compte>.github.io/cooking-easy/`. Le préfixe `/cooking-easy` est géré automatiquement (variable `NEXT_PUBLIC_BASE_PATH`).

Le site fonctionne aussi tel quel sur Vercel ou Netlify (`npm run build`, dossier de sortie `out`).

## Photos

Les photos originales (haute définition) sont dans `assets/photos/`. Avant `npm run dev` et `npm run build`, le script `scripts/optimiser-photos.mjs` (sharp) génère automatiquement dans `public/images/photos/` (non versionné) :

- `nom-160.webp` et `nom-480.webp` pour l'affichage (vignettes de 5 à 30 Ko) ;
- `nom.jpg` en 1 200 px pour le partage sur les réseaux sociaux et les données structurées.

Pour régénérer à la main : `npm run photos`.
