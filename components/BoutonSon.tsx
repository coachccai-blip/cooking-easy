"use client";

import { useEffect, useState } from "react";
import { abonnerSon, definirSon, jouer, sonActif } from "@/lib/sons";

/** Active ou coupe les bruitages (mémorisé dans le navigateur). */
export default function BoutonSon({ className = "" }: { className?: string }) {
  const [actif, setActif] = useState(true);

  useEffect(() => {
    setActif(sonActif());
    return abonnerSon(setActif);
  }, []);

  return (
    <button
      type="button"
      aria-pressed={actif}
      aria-label={actif ? "Couper les bruitages" : "Activer les bruitages"}
      title={actif ? "Couper les bruitages" : "Activer les bruitages"}
      onClick={() => {
        definirSon(!actif);
        if (!actif) jouer("coche", { forcer: true });
      }}
      className={className}
    >
      <span aria-hidden="true">{actif ? "🔊" : "🔇"}</span>
    </button>
  );
}
