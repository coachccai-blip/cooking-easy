import { describe, expect, it } from "vitest";
import {
  ajusterIngredient,
  arrondirQuantite,
  bornerPortions,
  fractionFr,
  grouperIngredients,
} from "@/lib/portions";
import type { Ingredient } from "@/lib/schema";

const ing = (p: Partial<Ingredient>): Ingredient => ({
  groupe: null,
  quantite: 1,
  unite: null,
  nom: "x",
  ...p,
});

describe("arrondirQuantite", () => {
  it("arrondit les grammes à la dizaine au-delà de 100 g", () => {
    expect(arrondirQuantite(333.33, "g").texte).toBe("330");
    expect(arrondirQuantite(146, "g").texte).toBe("150");
  });
  it("arrondit à 5 g entre 10 et 100 g", () => {
    expect(arrondirQuantite(13.3, "g").texte).toBe("15");
    expect(arrondirQuantite(7.4, "g").texte).toBe("7");
  });
  it("bascule en kg au-delà de 1 000 g, avec une virgule", () => {
    expect(arrondirQuantite(1200, "g")).toMatchObject({ texte: "1,2", unite: "kg" });
  });
  it("arrondit les kg au dixième", () => {
    expect(arrondirQuantite(0.5, "kg").texte).toBe("0,5");
    expect(arrondirQuantite(1.666, "kg").texte).toBe("1,7");
  });
  it("donne une fourchette pour un nombre d'œufs non entier", () => {
    expect(arrondirQuantite(1.5, null)).toMatchObject({ texte: "1 à 2", fourchette: true });
    expect(arrondirQuantite(4.5, null).texte).toBe("4 à 5");
  });
  it("garde l'entier quand la valeur en est proche", () => {
    expect(arrondirQuantite(2.1, null).texte).toBe("2");
    expect(arrondirQuantite(3.9, null).texte).toBe("4");
  });
  it("arrondit à ½ ou 1 sous 1 sans unité", () => {
    expect(arrondirQuantite(0.5, null).texte).toBe("½");
    expect(arrondirQuantite(0.25, null).texte).toBe("½");
    expect(arrondirQuantite(0.75, null).texte).toBe("1");
  });
  it("arrondit les cuillères au demi", () => {
    expect(arrondirQuantite(1.5, "c. à soupe").texte).toBe("1 ½");
    expect(arrondirQuantite(0.33, "c. à café").texte).toBe("¼");
    expect(arrondirQuantite(2.7, "c. à soupe").texte).toBe("2 ½");
  });
});

describe("fractionFr", () => {
  it("formate entiers et fractions", () => {
    expect(fractionFr(2)).toBe("2");
    expect(fractionFr(0.75)).toBe("¾");
    expect(fractionFr(3.25)).toBe("3 ¼");
  });
});

describe("ajusterIngredient", () => {
  it("passer de 4 à 2 portions divise par 2", () => {
    expect(
      ajusterIngredient(ing({ quantite: 400, unite: "g", nom: "spaghetti" }), 4, 2).texte,
    ).toBe("200 g de spaghetti");
    expect(
      ajusterIngredient(ing({ quantite: 800, unite: "ml", nom: "bouillon" }), 4, 2).texte,
    ).toBe("400 ml de bouillon");
  });
  it("élide « de » devant une voyelle ou un h muet", () => {
    expect(
      ajusterIngredient(ing({ quantite: 2, unite: "c. à soupe", nom: "huile d'olive" }), 4, 4)
        .texte,
    ).toBe("2 c. à soupe d'huile d'olive");
  });
  it("accorde au singulier", () => {
    const oeufs = ing({ quantite: 4, nom: "œufs", nomSingulier: "œuf" });
    expect(ajusterIngredient(oeufs, 4, 1).texte).toBe("1 œuf");
    expect(ajusterIngredient(oeufs, 4, 3).texte).toBe("3 œufs");
    expect(ajusterIngredient(oeufs, 8, 3).texte).toBe("1 à 2 œufs");
  });
  it("gère « selon le goût »", () => {
    expect(ajusterIngredient(ing({ quantite: null, nom: "sel" }), 4, 2)).toEqual({
      quantite: null,
      nom: "sel",
      texte: "Sel, selon le goût",
    });
  });
});

describe("bornerPortions", () => {
  it("reste entre 1 et 12", () => {
    expect(bornerPortions(0)).toBe(1);
    expect(bornerPortions(13)).toBe(12);
    expect(bornerPortions(Number.NaN)).toBe(1);
    expect(bornerPortions(5)).toBe(5);
  });
});

describe("grouperIngredients", () => {
  it("regroupe en gardant l'ordre et les index d'origine", () => {
    const g = grouperIngredients([
      { groupe: "A", n: 0 },
      { groupe: "B", n: 1 },
      { groupe: "A", n: 2 },
    ]);
    expect(g.map((x) => x.groupe)).toEqual(["A", "B"]);
    expect(g[0].items.map((i) => i.index)).toEqual([0, 2]);
  });
});
