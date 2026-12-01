import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { recetteSchema } from "@/lib/schema";

const dossier = path.join(__dirname, "..", "content", "recettes");
/** Une photo « /images/photos/x.jpg » doit avoir sa source dans assets/photos/x.(png|jpg…). */
function existePhoto(image: string): boolean {
  const racine = path.join(__dirname, "..");
  if (!image.startsWith("/images/photos/"))
    return fs.existsSync(path.join(racine, "public", image));
  const nom = path.basename(image).replace(/\.[^.]+$/, "");
  return fs
    .readdirSync(path.join(racine, "assets", "photos"))
    .some((f) => f.replace(/\.[^.]+$/, "") === nom);
}

const fichiers = fs.readdirSync(dossier).filter((f) => f.endsWith(".json"));

describe("fichiers de recettes", () => {
  it("contient au moins 5 recettes couvrant les 3 catégories", () => {
    expect(fichiers.length).toBeGreaterThanOrEqual(5);
    const cats = new Set(
      fichiers.map((f) => JSON.parse(fs.readFileSync(path.join(dossier, f), "utf8")).categorie),
    );
    expect([...cats].sort()).toEqual(["Dessert", "Entrée", "Plat"]);
  });

  it.each(fichiers)("%s est valide", (f) => {
    const data = JSON.parse(fs.readFileSync(path.join(dossier, f), "utf8"));
    const res = recetteSchema.safeParse(data);
    expect(res.success, JSON.stringify(res.error?.issues)).toBe(true);
    expect(data.slug).toBe(f.replace(/\.json$/, ""));
    expect(data.etapes.length).toBeGreaterThanOrEqual(5);
    expect(data.etapes.length).toBeLessThanOrEqual(10);
    expect(data.astuces.length).toBeGreaterThanOrEqual(2);
    expect(data.astuces.length).toBeLessThanOrEqual(4);
    const images: string[] = [
      data.image,
      ...data.ingredients.map((i: { image?: string }) => i.image),
      ...data.etapes.map((e: { image?: string }) => e.image),
    ].filter(Boolean);
    for (const image of images) expect(existePhoto(image), image).toBe(true);
  });

  it("refuse une recette à laquelle il manque un champ obligatoire", () => {
    const data = JSON.parse(fs.readFileSync(path.join(dossier, fichiers[0]), "utf8"));
    delete data.titre;
    expect(recetteSchema.safeParse(data).success).toBe(false);
  });
});
