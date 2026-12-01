/**
 * Génère les versions web des photos déposées dans assets/photos/.
 * Pour chaque photo « nom.(png|jpg|jpeg|webp) », produit dans public/images/photos/ :
 *   - nom-160.webp  (vignettes : ingrédients, étapes)
 *   - nom-480.webp  (cartes et en-tête de recette)
 *   - nom.jpg       (1200 px, partage sur les réseaux et données structurées)
 * Ne régénère que les fichiers absents ou plus anciens que la source.
 * Lancé automatiquement avant `npm run dev` et `npm run build`.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SOURCE = path.join(process.cwd(), "assets", "photos");
const SORTIE = path.join(process.cwd(), "public", "images", "photos");

const VARIANTES = [
  { suffixe: "-160.webp", largeur: 160, format: (s) => s.webp({ quality: 72 }) },
  { suffixe: "-480.webp", largeur: 480, format: (s) => s.webp({ quality: 74 }) },
  { suffixe: ".jpg", largeur: 1200, format: (s) => s.jpeg({ quality: 78, mozjpeg: true }) },
];

fs.mkdirSync(SORTIE, { recursive: true });
const sources = fs.readdirSync(SOURCE).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));

let generees = 0;
for (const fichier of sources) {
  const src = path.join(SOURCE, fichier);
  const nom = fichier.replace(/\.[^.]+$/, "");
  const dateSrc = fs.statSync(src).mtimeMs;
  for (const v of VARIANTES) {
    const dest = path.join(SORTIE, nom + v.suffixe);
    if (fs.existsSync(dest) && fs.statSync(dest).mtimeMs >= dateSrc) continue;
    await v
      .format(sharp(src).rotate().resize({ width: v.largeur, withoutEnlargement: true }))
      .toFile(dest);
    generees++;
  }
}
console.log(`Photos : ${sources.length} sources, ${generees} fichier(s) généré(s).`);
