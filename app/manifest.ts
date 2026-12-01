import type { MetadataRoute } from "next";
import { asset } from "@/lib/chemin";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: asset("/"),
    name: "Cooking Easy — Recettes pas à pas",
    short_name: "Cooking Easy",
    description: "Des recettes simples, expliquées pas à pas. Fonctionne aussi hors connexion.",
    lang: "fr",
    dir: "ltr",
    start_url: asset("/"),
    scope: asset("/"),
    display: "standalone",
    orientation: "portrait",
    background_color: "#fff8ec",
    theme_color: "#f28a1e",
    categories: ["food", "lifestyle"],
    icons: [
      { src: asset("/icons/icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
      { src: asset("/icons/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: asset("/icons/maskable-192.png"),
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: asset("/icons/maskable-512.png"),
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
