"use client";

/** Compteur local des recettes menées jusqu'au bout (gamification). */

const CLE = "cooking-easy:reussites";

type Reussites = Record<string, { nombre: number; derniere: number }>;

function lire(): Reussites {
  try {
    return JSON.parse(localStorage.getItem(CLE) ?? "{}") as Reussites;
  } catch {
    return {};
  }
}

export function nombreReussites(slug: string): number {
  return lire()[slug]?.nombre ?? 0;
}

/** Enregistre une réussite et renvoie le nouveau total pour cette recette. */
export function enregistrerReussite(slug: string): number {
  const r = lire();
  const nombre = (r[slug]?.nombre ?? 0) + 1;
  r[slug] = { nombre, derniere: Date.now() };
  try {
    localStorage.setItem(CLE, JSON.stringify(r));
  } catch {
    /* ignoré */
  }
  return nombre;
}
