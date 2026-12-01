import { z } from "zod";

export const CATEGORIES = ["Entrée", "Plat", "Dessert"] as const;
export const DIFFICULTES = ["Facile", "Moyen"] as const;

export const ingredientSchema = z.object({
  /** Sous-titre de groupe, ex. « Pour la garniture ». `null` = pas de groupe. */
  groupe: z.string().min(1).nullable(),
  /** `null` = « selon le goût » (sel, poivre…). */
  quantite: z.number().positive().nullable(),
  /** Unité courte : g, kg, ml, cl, l, c. à soupe, c. à café, pincée… `null` = sans unité. */
  unite: z.string().min(1).nullable(),
  /** Nom tel qu'il s'affiche au pluriel ou pour une quantité > 1, ex. « œufs ». */
  nom: z.string().min(1),
  /** Forme utilisée quand la quantité est ≤ 1, ex. « œuf ». Facultatif. */
  nomSingulier: z.string().min(1).optional(),
  /** Photo de l'ingrédient (facultative), ex. « /images/photos/ingredient-oeufs.jpg ». */
  image: z.string().min(1).optional(),
});

export const etapeSchema = z.object({
  texte: z.string().min(1),
  /** Durée indicative en minutes, `null` si sans objet. */
  dureeMinutes: z.number().positive().nullable(),
  /** `true` si la durée est une attente (cuisson, repos) : affiche un minuteur. */
  minuteur: z.boolean().optional(),
  /** Photo illustrant l'étape (facultative) et son texte alternatif. */
  image: z.string().min(1).optional(),
  imageAlt: z.string().min(1).optional(),
});

export const recetteSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug en minuscules et tirets"),
  titre: z.string().min(1),
  description: z.string().min(1),
  categorie: z.enum(CATEGORIES),
  difficulte: z.enum(DIFFICULTES),
  cout: z.enum(["€", "€€", "€€€"]),
  portions: z.number().int().min(1).max(12),
  tempsPreparation: z.number().int().min(0),
  tempsCuisson: z.number().int().min(0),
  /** Temps de repos hors temps total (réfrigération, pousse…). */
  tempsRepos: z.number().int().min(0).optional(),
  image: z.string().min(1),
  imageAlt: z.string().min(1),
  /** Couleur de fond utilisée pendant le chargement de l'image. */
  couleur: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
  tags: z.array(z.string().min(1)),
  ustensiles: z.array(z.string().min(1)).min(1),
  ingredients: z.array(ingredientSchema).min(1),
  etapes: z.array(etapeSchema).min(1),
  astuces: z.array(z.string().min(1)).min(1),
});

export type Recette = z.infer<typeof recetteSchema>;
export type Ingredient = z.infer<typeof ingredientSchema>;
export type Etape = z.infer<typeof etapeSchema>;
export type Categorie = (typeof CATEGORIES)[number];
export type Difficulte = (typeof DIFFICULTES)[number];
