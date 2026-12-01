"use client";

import { PORTIONS_MAX, PORTIONS_MIN } from "@/lib/portions";

type Props = { valeur: number; onChange: (n: number) => void };

export default function SelecteurPortions({ valeur, onChange }: Props) {
  const bouton =
    "flex h-11 w-11 items-center justify-center rounded-full bg-orange text-2xl font-bold text-brun shadow-sm transition hover:bg-jaune disabled:cursor-not-allowed disabled:bg-sable disabled:text-brun-doux";
  return (
    <div className="flex items-center gap-3" role="group" aria-labelledby="libelle-portions">
      <span id="libelle-portions" className="font-semibold">
        Portions
      </span>
      <button
        type="button"
        className={bouton}
        onClick={() => onChange(valeur - 1)}
        disabled={valeur <= PORTIONS_MIN}
        aria-label="Retirer une portion"
      >
        −
      </button>
      <output
        aria-live="polite"
        className="font-titre min-w-8 text-center text-2xl font-bold tabular-nums"
      >
        {valeur}
      </output>
      <button
        type="button"
        className={bouton}
        onClick={() => onChange(valeur + 1)}
        disabled={valeur >= PORTIONS_MAX}
        aria-label="Ajouter une portion"
      >
        +
      </button>
    </div>
  );
}
