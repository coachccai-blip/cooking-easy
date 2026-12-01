# Cooking Easy

Site de démo présentant 5 recettes maison simples, expliquées pas à pas : ingrédients, étapes, temps et astuces. Pensé d'abord pour le téléphone posé sur le plan de travail.

**Stack :** Next.js 15 (App Router, export statique) · TypeScript · Tailwind CSS 4 · Zod · Vitest. Aucune base de données : les recettes sont des fichiers JSON.

## Fonctionnalités

- Accueil : cartes cliquables, filtres par catégorie et durée (cumulables), recherche en direct par nom ou ingrédient (sans tenir compte des accents ni des majuscules), état « aucun résultat ».
- Page recette : bandeau d'infos, portions ajustables (1 à 12) avec arrondis lisibles, ingrédients groupés à cocher, étapes à cocher, minuteur par étape (son, vibration, alerte visuelle), astuces, recettes associées, données structurées schema.org `Recipe`.
- Mode cuisine : garde l'écran allumé (Wake Lock API) et agrandit le texte des étapes.
- Impression : version A4 sans en-tête ni boutons (1 à 2 pages).
- Mémoire locale : portions et cases cochées conservées par recette (localStorage), bouton « Recommencer ».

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
2. Ajoutez son image dans `public/images/` et indiquez son chemin dans `image` (ex. `/images/<slug>.jpg`), avec un texte alternatif dans `imageAlt`.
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
public/              logo, images des plats
tests/               tests Vitest
assets/              logo source en haute définition
```

## Déploiement sur GitHub Pages

Le workflow `.github/workflows/deploy.yml` vérifie (lint, formatage, tests) et construit le site à chaque push. Sur la branche `main`, il le publie sur GitHub Pages.

Une seule fois : dans **Settings → Pages** du dépôt, choisir **Source : GitHub Actions**.

Le site est alors publié sur `https://<compte>.github.io/cooking-easy/`. Le préfixe `/cooking-easy` est géré automatiquement (variable `NEXT_PUBLIC_BASE_PATH`).

Le site fonctionne aussi tel quel sur Vercel ou Netlify (`npm run build`, dossier de sortie `out`).

## Images

Les visuels des plats sont des illustrations de remplacement (SVG) aux couleurs du logo. Pour utiliser de vraies photos, déposez-les dans `public/images/` et mettez à jour le champ `image` des recettes.
