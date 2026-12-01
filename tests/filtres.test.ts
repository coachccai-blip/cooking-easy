import { describe, expect, it } from "vitest";
import {
  CRITERES_VIDES,
  dureeIso,
  filtrerRecettes,
  formaterDuree,
  normaliser,
  recettesAssociees,
} from "@/lib/filtres";
import { formaterChrono } from "@/lib/minuteur";

const r = (
  slug: string,
  categorie: "Entrée" | "Plat" | "Dessert",
  prep: number,
  cuisson: number,
  ingredients: string[],
  titre = slug,
) => ({
  slug,
  titre,
  categorie,
  tempsPreparation: prep,
  tempsCuisson: cuisson,
  tags: [] as string[],
  ingredients: ingredients.map((nom) => ({ nom })),
});

const recettes = [
  r("omelette", "Plat", 5, 5, ["œufs", "beurre"], "Omelette aux fines herbes"),
  r("veloute", "Entrée", 15, 25, ["potimarron"], "Velouté de potimarron"),
  r("poulet", "Plat", 15, 60, ["poulet"], "Poulet rôti"),
  r("mousse", "Dessert", 15, 5, ["chocolat", "œufs"], "Mousse au chocolat"),
];

const slugs = (c: Partial<typeof CRITERES_VIDES>) =>
  filtrerRecettes(recettes, { ...CRITERES_VIDES, ...c }).map((x) => x.slug);

describe("normaliser", () => {
  it("ignore accents, ligatures et majuscules", () => {
    expect(normaliser("  Velouté  ŒUFS ")).toBe("veloute oeufs");
  });
});

describe("filtrerRecettes", () => {
  it("sans critère, renvoie tout", () => {
    expect(slugs({})).toHaveLength(4);
  });
  it("recherche par ingrédient sans accent", () => {
    expect(slugs({ recherche: "oeuf" })).toEqual(["omelette", "mousse"]);
    expect(slugs({ recherche: "ŒUF" })).toEqual(["omelette", "mousse"]);
  });
  it("recherche par titre", () => {
    expect(slugs({ recherche: "veloute" })).toEqual(["veloute"]);
  });
  it("catégories en OU", () => {
    expect(slugs({ categories: ["Entrée", "Dessert"] })).toEqual(["veloute", "mousse"]);
  });
  it("durées", () => {
    expect(slugs({ durees: ["moins-30"] })).toEqual(["omelette", "mousse"]);
    expect(slugs({ durees: ["30-60"] })).toEqual(["veloute"]);
    expect(slugs({ durees: ["plus-60"] })).toEqual(["poulet"]);
  });
  it("combine filtres et recherche en ET", () => {
    expect(slugs({ categories: ["Plat"], durees: ["moins-30"], recherche: "oeuf" })).toEqual([
      "omelette",
    ]);
    expect(slugs({ categories: ["Entrée"], recherche: "chocolat" })).toEqual([]);
  });
});

describe("durées", () => {
  it("formate en minutes et heures", () => {
    expect(formaterDuree(10)).toBe("10 min");
    expect(formaterDuree(75)).toBe("1 h 15");
    expect(formaterDuree(180)).toBe("3 h");
  });
  it("produit une durée ISO 8601", () => {
    expect(dureeIso(75)).toBe("PT1H15M");
    expect(dureeIso(10)).toBe("PT10M");
    expect(dureeIso(120)).toBe("PT2H");
    expect(dureeIso(0)).toBe("PT0M");
  });
  it("formate le chrono", () => {
    expect(formaterChrono(125)).toBe("2:05");
    expect(formaterChrono(3725)).toBe("1:02:05");
  });
});

describe("recettesAssociees", () => {
  it("exclut la recette courante et privilégie la même catégorie", () => {
    const a = recettesAssociees(recettes[0], recettes);
    expect(a.map((x) => x.slug)).toEqual(["poulet", "veloute", "mousse"]);
    expect(recettesAssociees(recettes[0], recettes, 2)).toHaveLength(2);
  });
});
