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
    <section aria-labelledby="titre-recettes" className="flex flex-col gap-6">
      <h2 id="titre-recettes" className="sr-only">
        Les recettes
      </h2>
      <Filtres criteres={criteres} onChange={setCriteres} onReinitialiser={reinitialiser} />

      <p className="text-brun-doux text-sm" aria-live="polite">
        {resultats.length === recettes.length
          ? `${recettes.length} recettes`
          : `${resultats.length} recette${resultats.length > 1 ? "s" : ""} sur ${recettes.length}`}
      </p>

      {resultats.length > 0 ? (
        <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {resultats.map((r) => (
            <li key={r.slug}>
              <CarteRecette recette={r} titreNiveau="h3" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="border-sable flex flex-col items-center gap-4 rounded-3xl border-2 border-dashed bg-white/60 px-6 py-12 text-center">
          <p className="font-titre text-xl font-bold">Aucune recette ne correspond</p>
          <p className="text-brun-doux">Essayez un autre mot ou retirez un filtre.</p>
          <button
            type="button"
            onClick={reinitialiser}
            className="bg-orange-fonce hover:bg-brun min-h-11 rounded-full px-6 font-semibold text-white"
          >
            Réinitialiser la recherche
          </button>
        </div>
      )}
    </section>
  );
}
