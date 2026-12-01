import type { Recette } from "./schema";

/** Données minimales envoyées au navigateur pour les cartes et le filtrage. */
export type RecetteResume = Pick<
  Recette,
  | "slug"
  | "titre"
  | "categorie"
  | "difficulte"
  | "portions"
  | "tempsPreparation"
  | "tempsCuisson"
  | "tempsRepos"
  | "image"
  | "imageAlt"
  | "couleur"
  | "tags"
> & { ingredients: { nom: string }[] };

export function resumer(r: Recette): RecetteResume {
  return {
    slug: r.slug,
    titre: r.titre,
    categorie: r.categorie,
    difficulte: r.difficulte,
    portions: r.portions,
    tempsPreparation: r.tempsPreparation,
    tempsCuisson: r.tempsCuisson,
    tempsRepos: r.tempsRepos,
    image: r.image,
    imageAlt: r.imageAlt,
    couleur: r.couleur,
    tags: r.tags,
    ingredients: r.ingredients.map((i) => ({ nom: i.nom })),
  };
}
