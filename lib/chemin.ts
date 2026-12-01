/** Préfixe un chemin de fichier statique par le basePath (ex. /cooking-easy sur GitHub Pages). */
export function asset(chemin: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${base}${chemin}`;
}

/**
 * Version web optimisée d'une photo, générée par scripts/optimiser-photos.mjs.
 * « /images/photos/poulet-roti.jpg » + 480 → « /cooking-easy/images/photos/poulet-roti-480.webp »
 */
export function photo(image: string, largeur: 160 | 480): string {
  return asset(image.replace(/\.(jpe?g|png|webp)$/i, `-${largeur}.webp`));
}

/** Attributs src/srcSet pour une image affichée à `largeurAffichee` px CSS. */
export function srcPhoto(image: string, largeurAffichee: number) {
  if (!image.startsWith("/images/photos/")) return { src: asset(image) };
  return largeurAffichee <= 80
    ? { src: photo(image, 160) }
    : {
        src: photo(image, 480),
        srcSet: `${photo(image, 160)} 160w, ${photo(image, 480)} 480w`,
        sizes: `${largeurAffichee}px`,
      };
}

/** URL absolue (données structurées, partage). */
export function urlAbsolue(chemin: string): string {
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (!site) return asset(chemin);
  return new URL(asset(chemin), site).toString();
}
