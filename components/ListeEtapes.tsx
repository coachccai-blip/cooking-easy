"use client";

import type { Etape } from "@/lib/schema";
import { formaterDuree } from "@/lib/filtres";
import { IconeCoche, IconeHorloge } from "./Icones";
import Minuteur from "./Minuteur";

type Props = {
  etapes: Etape[];
  faites: number[];
  onBasculer: (index: number) => void;
};

export default function ListeEtapes({ etapes, faites, onBasculer }: Props) {
  return (
    <ol className="flex flex-col gap-3">
      {etapes.map((etape, i) => {
        const faite = faites.includes(i);
        return (
          <li
            key={i}
            className={`carte-etape rounded-2xl border-2 bg-white p-4 transition sm:p-5 ${
              faite ? "border-sable bg-white/60" : "border-transparent shadow-sm"
            }`}
          >
            <button
              type="button"
              aria-pressed={faite}
              onClick={() => onBasculer(i)}
              className="flex w-full items-start gap-4 rounded-xl text-left"
            >
              <span
                aria-hidden="true"
                className={`font-titre flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-bold ${
                  faite ? "bg-basilic text-white" : "bg-orange text-brun"
                }`}
              >
                {faite ? <IconeCoche className="h-5 w-5" /> : i + 1}
              </span>
              <span className="flex flex-col gap-1 pt-1.5">
                <span className="sr-only">
                  Étape {i + 1}
                  {faite ? " (faite)" : ""} :{" "}
                </span>
                <span
                  className={`texte-etape text-lg leading-relaxed ${faite ? "text-brun-doux decoration-sable line-through" : ""}`}
                >
                  {etape.texte}
                </span>
                {etape.dureeMinutes && (
                  <span className="text-brun-doux flex items-center gap-1.5 text-sm">
                    <IconeHorloge />
                    {formaterDuree(etape.dureeMinutes)}
                  </span>
                )}
              </span>
            </button>
            {etape.minuteur && etape.dureeMinutes && (
              <div className="no-print mt-3 pl-15">
                <Minuteur minutes={etape.dureeMinutes} etape={i + 1} />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
