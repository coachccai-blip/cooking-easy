import type { MetadataRoute } from "next";
import { asset } from "@/lib/chemin";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cooking Easy",
    short_name: "Cooking Easy",
    description: "Des recettes simples, expliquées pas à pas.",
    start_url: asset("/"),
    display: "standalone",
    background_color: "#fff8ec",
    theme_color: "#f28a1e",
    lang: "fr",
    icons: [
      { src: asset("/logo-192.webp"), sizes: "192x192", type: "image/webp" },
      { src: asset("/logo-512.webp"), sizes: "512x512", type: "image/webp" },
    ],
  };
}
