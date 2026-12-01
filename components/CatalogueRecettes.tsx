"use client";

import { useMemo, useState } from "react";
import { CRITERES_VIDES, filtrerRecettes, type CriteresFiltre } from "@/lib/filtres";
import type { RecetteResume } from "@/lib/resume";
import CarteRecette from "./CarteRecette";
import Filtres from "./Filtres";

export default function CatalogueRecettes({ recettes }: { recettes: RecetteResume[] }) {
  const [criteres, setCriteres] = useState<CriteresFiltre>(CRITERES_VIDES);
  const resultats = useMemo(() => filtrerRecettes(recettes, criteres), [recettes, criteres]);
  const reinitialiser = () => setCriteres(CRITERES_VIDES);

  return (
    <section aria-labelledby="titre-recettes">
      {/* Barre de recherche et filtres collée en haut pendant le défilement */}
      <div className="z-20 -mx-4 bg-creme/95 px-4 pt-3 pb-2 backdrop-blur supports-[backdrop-filter]:bg-creme/80 sm:-mx-6 sm:px-6 md:sticky md:top-0">
        <Filtres criteres={criteres} onChange={setCriteres} onReinitialiser={reinitialiser} />
      </div>

      <div className="mt-3 mb-3 flex items-baseline justify-between gap-2">
        <h2 id="titre-recettes" className="text-xl font-bold">
          Nos recettes
        </h2>
        <p className="text-sm text-brun-doux" aria-live="polite">
          {resultats.length === recettes.length
            ? `${recettes.length} recettes`
            : `${resultats.length} sur ${recettes.length}`}
        </p>
      </div>

      {resultats.length > 0 ? (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
          {resultats.map((r, i) => (
            <li key={r.slug} className="anim-apparition" style={{ animationDelay: `${i * 60}ms` }}>
              <CarteRecette recette={r} titreNiveau="h3" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-sable bg-white/60 px-6 py-10 text-center">
          <p aria-hidden="true" className="text-4xl">
            🍽️
          </p>
          <p className="font-titre text-xl font-bold">Aucune recette ne correspond</p>
          <p className="text-brun-doux">Essayez un autre mot ou retirez un filtre.</p>
          <button
            type="button"
            onClick={reinitialiser}
            className="min-h-11 rounded-full bg-orange-fonce px-6 font-semibold text-white hover:bg-brun"
          >
            Réinitialiser la recherche
          </button>
        </div>
      )}
    </section>
  );
}
