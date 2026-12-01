import "server-only";
import fs from "node:fs";
import path from "node:path";
import { recetteSchema, type Recette } from "./schema";

const DOSSIER = path.join(process.cwd(), "content", "recettes");

let cache: Recette[] | null = null;

/**
 * Lit et valide tous les fichiers `content/recettes/*.json`.
 * Lève une erreur (et fait donc échouer le build) si un fichier est invalide.
 */
export function getRecettes(): Recette[] {
  if (cache) return cache;

  const fichiers = fs
    .readdirSync(DOSSIER)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const recettes = fichiers.map((fichier) => {
    const brut = fs.readFileSync(path.join(DOSSIER, fichier), "utf8");
    let json: unknown;
    try {
      json = JSON.parse(brut);
    } catch (e) {
      throw new Error(`Recette ${fichier} : JSON invalide (${(e as Error).message})`);
    }
    const resultat = recetteSchema.safeParse(json);
    if (!resultat.success) {
      const details = resultat.error.issues
        .map((i) => `  - ${i.path.join(".") || "(racine)"} : ${i.message}`)
        .join("\n");
      throw new Error(`Recette ${fichier} invalide :\n${details}`);
    }
    if (resultat.data.slug !== fichier.replace(/\.json$/, "")) {
      throw new Error(`Recette ${fichier} : le slug doit correspondre au nom du fichier.`);
    }
    return resultat.data;
  });

  cache = recettes;
  return recettes;
}

export function getRecette(slug: string): Recette | undefined {
  return getRecettes().find((r) => r.slug === slug);
}
