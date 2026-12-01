"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { explosionFinale } from "@/lib/effets";
import { formaterDuree } from "@/lib/filtres";
import { jouer } from "@/lib/sons";

type Props = {
  ouvert: boolean;
  titre: string;
  minutes: number | null;
  reussites: number;
  onFermer: () => void;
  onRecommencer: () => void;
};

function rang(n: number): string {
  return n === 1 ? "1re" : `${n}e`;
}

/** Fenêtre de fin de recette : trophée, statistiques et confettis à volonté. */
export default function Celebration({
  ouvert,
  titre,
  minutes,
  reussites,
  onFermer,
  onRecommencer,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ouvert && !d.open) d.showModal();
    if (!ouvert && d.open) d.close();
  }, [ouvert]);

  const encore = () => {
    explosionFinale();
    jouer("victoire");
  };

  return (
    <dialog
      ref={ref}
      onClose={onFermer}
      aria-labelledby="titre-celebration"
      className="celebration m-auto w-[min(92vw,24rem)] overflow-visible rounded-3xl bg-transparent p-0 text-brun backdrop:bg-brun/60"
      onClick={(e) => {
        if (e.target === ref.current) onFermer();
      }}
    >
      <div className="relative overflow-hidden rounded-3xl bg-creme px-6 pt-16 pb-6 text-center shadow-2xl">
        <div
          aria-hidden="true"
          className="rayons absolute top-[-60%] left-1/2 h-[140%] w-[140%] -translate-x-1/2"
        />
        <div className="relative">
          <button
            type="button"
            onClick={encore}
            aria-label="Encore des confettis !"
            className="trophee mx-auto -mt-10 mb-2 block text-7xl leading-none"
          >
            🏆
          </button>
          <p className="text-sm font-bold tracking-widest text-orange-fonce uppercase">
            Recette terminée
          </p>
          <h2 id="titre-celebration" className="mt-1 text-3xl font-bold">
            Bravo, chef !
          </h2>
          <p className="mt-2 text-brun-doux">
            <strong className="text-brun">{titre}</strong> : c&apos;est prêt, bon appétit !
          </p>

          <dl className="mt-5 grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-white p-3 ring-1 ring-sable">
              <dt className="text-xs font-semibold text-brun-doux uppercase">Temps</dt>
              <dd className="font-titre text-xl font-bold">
                {minutes !== null ? formaterDuree(Math.max(1, minutes)) : "—"}
              </dd>
            </div>
            <div className="rounded-2xl bg-white p-3 ring-1 ring-sable">
              <dt className="text-xs font-semibold text-brun-doux uppercase">Réussite</dt>
              <dd className="font-titre text-xl font-bold">
                {rang(reussites)} fois <span aria-hidden="true">⭐</span>
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={onFermer}
              className="min-h-12 rounded-full bg-orange-fonce text-lg font-bold text-white shadow-sm hover:bg-brun"
            >
              À table ! <span aria-hidden="true">😋</span>
            </button>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onRecommencer}
                className="min-h-11 flex-1 rounded-full bg-white text-sm font-semibold ring-1 ring-sable hover:ring-orange"
              >
                ↺ Recommencer
              </button>
              <Link
                href="/"
                className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-white text-sm font-semibold ring-1 ring-sable hover:ring-orange"
              >
                Autres recettes
              </Link>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
