/** Préfixe un chemin de fichier statique par le basePath (ex. /cooking-easy sur GitHub Pages). */
export function asset(chemin: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  return `${base}${chemin}`;
}
