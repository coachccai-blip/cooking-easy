import type { Categorie, Recette } from "./schema";

export type FiltreDuree = "moins-30" | "30-60" | "plus-60";

export const FILTRES_DUREE: { id: FiltreDuree; libelle: string; court: string }[] = [
  { id: "moins-30", libelle: "Moins de 30 min", court: "< 30 min" },
  { id: "30-60", libelle: "30 à 60 min", court: "30-60 min" },
  { id: "plus-60", libelle: "Plus d'1 h", court: "> 1 h" },
];

export type CriteresFiltre = {
  recherche: string;
  categories: Categorie[];
  durees: FiltreDuree[];
};

export const CRITERES_VIDES: CriteresFiltre = { recherche: "", categories: [], durees: [] };

/** Temps total = préparation + cuisson (le repos est affiché à part). */
export function tempsTotal(r: Pick<Recette, "tempsPreparation" | "tempsCuisson">): number {
  return r.tempsPreparation + r.tempsCuisson;
}

/** Minuscules, sans accents ni ligatures, espaces normalisés. */
export function normaliser(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/œ/gi, "oe")
    .replace(/æ/gi, "ae")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function correspondDuree(minutes: number, filtre: FiltreDuree): boolean {
  switch (filtre) {
    case "moins-30":
      return minutes < 30;
    case "30-60":
      return minutes >= 30 && minutes <= 60;
    case "plus-60":
      return minutes > 60;
  }
}

type RecetteFiltrable = Pick<
  Recette,
  "titre" | "categorie" | "tempsPreparation" | "tempsCuisson" | "tags"
> & { ingredients: { nom: string }[] };

/**
 * Filtre les recettes.
 * - Dans un même groupe (catégories, durées), les choix se cumulent (OU).
 * - Entre groupes et avec la recherche, ils se combinent (ET).
 * - La recherche porte sur le titre, les ingrédients et les tags ; chaque mot doit être trouvé.
 */
export function filtrerRecettes<T extends RecetteFiltrable>(
  recettes: T[],
  criteres: CriteresFiltre,
): T[] {
  const mots = normaliser(criteres.recherche).split(" ").filter(Boolean);

  return recettes.filter((r) => {
    if (criteres.categories.length > 0 && !criteres.categories.includes(r.categorie)) {
      return false;
    }
    if (
      criteres.durees.length > 0 &&
      !criteres.durees.some((d) => correspondDuree(tempsTotal(r), d))
    ) {
      return false;
    }
    if (mots.length > 0) {
      const corpus = normaliser(
        [r.titre, ...r.ingredients.map((i) => i.nom), ...r.tags].join(" | "),
      );
      if (!mots.every((m) => corpus.includes(m))) return false;
    }
    return true;
  });
}

export function aucunFiltre(c: CriteresFiltre): boolean {
  return c.recherche.trim() === "" && c.categories.length === 0 && c.durees.length === 0;
}

/** 10 → « 10 min », 75 → « 1 h 15 », 180 → « 3 h ». */
export function formaterDuree(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

/** Durée ISO 8601 pour schema.org : 75 → « PT1H15M ». */
export function dureeIso(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `PT${h ? `${h}H` : ""}${m || !h ? `${m}M` : ""}`;
}

/**
 * Choisit jusqu'à `max` recettes associées : d'abord la même catégorie,
 * puis les autres, en excluant la recette courante. Ordre stable.
 */
export function recettesAssociees<T extends Pick<Recette, "slug" | "categorie">>(
  courante: T,
  toutes: T[],
  max = 3,
): T[] {
  const autres = toutes.filter((r) => r.slug !== courante.slug);
  const memeCat = autres.filter((r) => r.categorie === courante.categorie);
  const reste = autres.filter((r) => r.categorie !== courante.categorie);
  return [...memeCat, ...reste].slice(0, max);
}
