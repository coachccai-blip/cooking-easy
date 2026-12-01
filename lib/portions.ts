import type { Ingredient } from "./schema";

export const PORTIONS_MIN = 1;
export const PORTIONS_MAX = 12;

export function bornerPortions(n: number): number {
  if (!Number.isFinite(n)) return PORTIONS_MIN;
  return Math.min(PORTIONS_MAX, Math.max(PORTIONS_MIN, Math.round(n)));
}

/** Arrondi au multiple de `pas` le plus proche, sans erreurs de virgule flottante. */
export function arrondirAu(valeur: number, pas: number): number {
  return Math.round(Math.round(valeur / pas) * pas * 1000) / 1000;
}

/** Nombre en notation française : 1,5 — 330 — 0,25. */
export function nombreFr(n: number): string {
  return n.toLocaleString("fr-FR", { maximumFractionDigits: 2, useGrouping: false });
}

const FRACTIONS: Record<string, string> = { "0.25": "¼", "0.5": "½", "0.75": "¾" };

/** 0,5 → « ½ », 1,5 → « 1 ½ », 2 → « 2 ». La valeur doit être un multiple de ¼. */
export function fractionFr(n: number): string {
  const entier = Math.floor(n);
  const reste = Math.round((n - entier) * 100) / 100;
  const frac = FRACTIONS[String(reste)];
  if (!frac) return nombreFr(n);
  return entier === 0 ? frac : `${entier} ${frac}`;
}

const UNITES_CUILLERE = ["c. à soupe", "c. à café", "pincée", "pincées", "verre", "verres"];

type Quantite = {
  /** Texte de la quantité seule, ex. « 330 », « 1 à 2 », « 1 ½ ». */
  texte: string;
  /** Unité à afficher (peut changer : 1 200 g → 1,2 kg). */
  unite: string | null;
  /** Valeur retenue après arrondi, pour l'accord singulier/pluriel. */
  valeur: number;
  /** Vrai si la quantité est une fourchette (« 1 à 2 »). */
  fourchette: boolean;
};

/**
 * Arrondit une quantité de façon lisible selon son unité.
 * - g / ml : au gramme sous 10, à 5 sous 100, à 10 sous 1 000, puis bascule en kg / l.
 * - cl : à l'unité sous 10, puis à 5.
 * - kg / l : au dixième.
 * - cuillères, pincées : au ¼ sous 1, puis au ½.
 * - sans unité (œufs, gousses…) : entier si proche, ½ ou 1 sous 1, sinon fourchette « 1 à 2 ».
 */
export function arrondirQuantite(valeur: number, unite: string | null): Quantite {
  const u = unite?.trim() ?? null;

  if (u === "g" || u === "ml") {
    if (valeur >= 1000) {
      const v = arrondirAu(valeur / 1000, 0.05);
      return { texte: nombreFr(v), unite: u === "g" ? "kg" : "l", valeur: v, fourchette: false };
    }
    const pas = valeur < 10 ? 1 : valeur < 100 ? 5 : 10;
    const v = Math.max(1, arrondirAu(valeur, pas));
    return { texte: nombreFr(v), unite: u, valeur: v, fourchette: false };
  }

  if (u === "cl") {
    const v = Math.max(1, arrondirAu(valeur, valeur < 10 ? 1 : 5));
    return { texte: nombreFr(v), unite: u, valeur: v, fourchette: false };
  }

  if (u === "kg" || u === "l") {
    const v = Math.max(0.1, arrondirAu(valeur, 0.1));
    return { texte: nombreFr(v), unite: u, valeur: v, fourchette: false };
  }

  if (u && UNITES_CUILLERE.includes(u)) {
    const v = Math.max(0.25, arrondirAu(valeur, valeur < 1 ? 0.25 : 0.5));
    return { texte: fractionFr(v), unite: u, valeur: v, fourchette: false };
  }

  if (u === null) {
    const entier = Math.round(valeur);
    if (Math.abs(valeur - entier) <= 0.15 && entier >= 1) {
      return { texte: String(entier), unite: null, valeur: entier, fourchette: false };
    }
    if (valeur < 1) {
      // « ½ citron » est naturel, « ¼ d'œuf » beaucoup moins : on s'en tient à ½ ou 1.
      if (valeur > 0.65) return { texte: "1", unite: null, valeur: 1, fourchette: false };
      return { texte: "½", unite: null, valeur: 0.5, fourchette: false };
    }
    const bas = Math.floor(valeur);
    return { texte: `${bas} à ${bas + 1}`, unite: null, valeur: bas + 1, fourchette: true };
  }

  // Unité inconnue : arrondi au dixième.
  const v = arrondirAu(valeur, 0.1);
  return { texte: nombreFr(v), unite: u, valeur: v, fourchette: false };
}

const VOYELLE = /^[aeiouyhàâäéèêëîïôöùûüœ]/i;

/** « de farine », « d'huile d'olive ». */
export function avecDe(nom: string): string {
  return VOYELLE.test(nom) ? `d'${nom}` : `de ${nom}`;
}

export type IngredientAffiche = {
  /** Quantité + unité, ex. « 330 g », « 1 à 2 », « 1 ½ c. à soupe », ou `null` si selon le goût. */
  quantite: string | null;
  /** Nom accordé, avec « de » si une unité précède : « de farine », « œufs ». */
  nom: string;
  /** Texte complet lisible : « 330 g de farine », « Sel, selon le goût ». */
  texte: string;
};

/**
 * Calcule l'affichage d'un ingrédient pour un nombre de portions donné.
 * Fonction pure : ne dépend que de ses arguments.
 */
export function ajusterIngredient(
  ingredient: Ingredient,
  portionsBase: number,
  portions: number,
): IngredientAffiche {
  if (ingredient.quantite === null) {
    const nom = ingredient.nom;
    return { quantite: null, nom, texte: `${majuscule(nom)}, selon le goût` };
  }

  const facteur = portions / portionsBase;
  const q = arrondirQuantite(ingredient.quantite * facteur, ingredient.unite);

  if (q.unite) {
    const quantite = `${q.texte} ${q.unite}`;
    const nom = avecDe(ingredient.nom);
    return { quantite, nom, texte: `${quantite} ${nom}` };
  }

  const singulier = !q.fourchette && q.valeur <= 1;
  const nom = singulier ? (ingredient.nomSingulier ?? ingredient.nom) : ingredient.nom;
  return { quantite: q.texte, nom, texte: `${q.texte} ${nom}` };
}

function majuscule(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Regroupe les ingrédients par `groupe` en conservant l'ordre d'apparition. */
export function grouperIngredients<T extends { groupe: string | null }>(
  ingredients: T[],
): { groupe: string | null; items: { item: T; index: number }[] }[] {
  const groupes: { groupe: string | null; items: { item: T; index: number }[] }[] = [];
  ingredients.forEach((item, index) => {
    let g = groupes.find((x) => x.groupe === item.groupe);
    if (!g) {
      g = { groupe: item.groupe, items: [] };
      groupes.push(g);
    }
    g.items.push({ item, index });
  });
  return groupes;
}
