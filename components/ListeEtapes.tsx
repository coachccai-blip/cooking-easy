"use client";

import type { Etape } from "@/lib/schema";
import { formaterDuree } from "@/lib/filtres";
import { photo } from "@/lib/chemin";
import { IconeHorloge } from "./Icones";
import Minuteur from "./Minuteur";

type Props = {
  etapes: Etape[];
  faites: number[];
  /** `cible` : la pastille numérotée, pour y faire partir les effets. */
  onBasculer: (index: number, cible: Element | null) => void;
};

export default function ListeEtapes({ etapes, faites, onBasculer }: Props) {
  // L'étape « en cours » est la première non faite.
  const enCours = etapes.findIndex((_, i) => !faites.includes(i));
  return (
    <ol className="flex flex-col gap-2">
      {etapes.map((etape, i) => {
        const faite = faites.includes(i);
        const courante = i === enCours;
        return (
          <li
            key={i}
            className={`carte-etape rounded-2xl p-3 transition duration-300 sm:p-4 ${
              faite
                ? "carte-validee bg-white/50"
                : courante
                  ? "etape-courante bg-white shadow-md ring-2 ring-orange"
                  : "bg-white shadow-sm ring-1 ring-sable"
            }`}
          >
            <button
              type="button"
              aria-pressed={faite}
              onClick={(e) => onBasculer(i, e.currentTarget.querySelector(".pastille"))}
              className="flex w-full items-start gap-3 rounded-xl text-left"
            >
              <span
                aria-hidden="true"
                className={`pastille mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-titre text-base font-bold transition ${
                  faite
                    ? "pastille-validee bg-basilic text-white"
                    : courante
                      ? "bg-orange text-brun"
                      : "bg-creme-fonce text-brun"
                }`}
              >
                {faite ? (
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                    <path
                      d="m5 12.5 4.5 4.5L19 7.5"
                      stroke="currentColor"
                      strokeWidth={3.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="trace-coche"
                    />
                  </svg>
                ) : (
                  i + 1
                )}
              </span>
              <span className="flex min-w-0 flex-col gap-1">
                <span className="sr-only">
                  Étape {i + 1}
                  {faite ? " (faite)" : courante ? " (en cours)" : ""} :{" "}
                </span>
                {courante && (
                  <span
                    aria-hidden="true"
                    className="no-print text-xs font-bold tracking-wider text-orange-fonce uppercase"
                  >
                    À faire maintenant
                  </span>
                )}
                <span
                  className={`texte-etape barre-texte text-lg leading-relaxed ${
                    faite ? "barre text-brun-doux" : ""
                  }`}
                >
                  {etape.texte}
                </span>
                {etape.dureeMinutes && (
                  <span className="flex items-center gap-1.5 text-sm text-brun-doux">
                    <IconeHorloge />
                    {formaterDuree(etape.dureeMinutes)}
                  </span>
                )}
              </span>
              {etape.image && (
                <img
                  src={photo(etape.image, 160)}
                  alt={etape.imageAlt ?? ""}
                  width={72}
                  height={72}
                  loading="lazy"
                  decoding="async"
                  className={`image-etape no-print ml-auto h-14 w-14 shrink-0 rounded-xl object-cover shadow-sm sm:h-18 sm:w-18 ${
                    faite ? "opacity-50 grayscale" : ""
                  }`}
                />
              )}
            </button>
            {etape.minuteur && etape.dureeMinutes && (
              <div className="no-print mt-2 pl-12">
                <Minuteur minutes={etape.dureeMinutes} etape={i + 1} />
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
