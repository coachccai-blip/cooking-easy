"use client";

import { useCallback, useEffect, useState } from "react";
import { bornerPortions } from "./portions";

export type EtatRecette = {
  portions: number;
  ingredients: number[];
  etapes: number[];
  /** Horodatage de la première case cochée (pour afficher le temps passé). */
  debut?: number;
};

const cle = (slug: string) => `cooking-easy:recette:${slug}`;

function lire(slug: string): Partial<EtatRecette> | null {
  try {
    const brut = window.localStorage.getItem(cle(slug));
    if (!brut) return null;
    const v = JSON.parse(brut) as Partial<EtatRecette>;
    return {
      portions: typeof v.portions === "number" ? bornerPortions(v.portions) : undefined,
      ingredients: Array.isArray(v.ingredients) ? v.ingredients.filter(Number.isInteger) : [],
      etapes: Array.isArray(v.etapes) ? v.etapes.filter(Number.isInteger) : [],
      debut: typeof v.debut === "number" ? v.debut : undefined,
    };
  } catch {
    return null;
  }
}

/** État d'une recette (portions, cases cochées) mémorisé dans le localStorage. */
export function useEtatRecette(slug: string, portionsDefaut: number) {
  const initial: EtatRecette = { portions: portionsDefaut, ingredients: [], etapes: [] };
  const [etat, setEtat] = useState<EtatRecette>(initial);
  const [charge, setCharge] = useState(false);

  // Lecture après le montage pour éviter tout décalage d'hydratation.
  useEffect(() => {
    const sauve = lire(slug);
    if (sauve) {
      setEtat({
        portions: sauve.portions ?? portionsDefaut,
        ingredients: sauve.ingredients ?? [],
        etapes: sauve.etapes ?? [],
        debut: sauve.debut,
      });
    }
    setCharge(true);
  }, [slug, portionsDefaut]);

  useEffect(() => {
    if (!charge) return;
    try {
      window.localStorage.setItem(cle(slug), JSON.stringify(etat));
    } catch {
      /* stockage indisponible (navigation privée…) : on ignore */
    }
  }, [etat, charge, slug]);

  const basculer = (liste: number[], i: number) =>
    liste.includes(i) ? liste.filter((x) => x !== i) : [...liste, i];

  return {
    etat,
    setPortions: useCallback(
      (n: number) => setEtat((e) => ({ ...e, portions: bornerPortions(n) })),
      [],
    ),
    basculerIngredient: useCallback(
      (i: number) =>
        setEtat((e) => ({
          ...e,
          ingredients: basculer(e.ingredients, i),
          debut: e.debut ?? Date.now(),
        })),
      [],
    ),
    basculerEtape: useCallback(
      (i: number) =>
        setEtat((e) => ({ ...e, etapes: basculer(e.etapes, i), debut: e.debut ?? Date.now() })),
      [],
    ),
    recommencer: useCallback(
      () => setEtat({ portions: portionsDefaut, ingredients: [], etapes: [] }),
      [portionsDefaut],
    ),
  };
}
