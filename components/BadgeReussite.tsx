"use client";

import { useEffect, useState } from "react";
import { nombreReussites } from "@/lib/reussites";

/** Badge « Réussie ×N » sur les cartes des recettes déjà terminées. */
export default function BadgeReussite({ slug }: { slug: string }) {
  const [n, setN] = useState(0);
  useEffect(() => setN(nombreReussites(slug)), [slug]);
  if (!n) return null;
  return (
    <span className="badge-apparition inline-flex items-center gap-0.5 rounded-full bg-jaune px-2 py-0.5 text-[0.65rem] font-bold tracking-normal text-brun normal-case">
      <span aria-hidden="true">🏆</span> Réussie{n > 1 ? ` ×${n}` : ""}
    </span>
  );
}
