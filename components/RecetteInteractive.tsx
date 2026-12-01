"use client";

import { useRef, useState } from "react";
import type { Recette } from "@/lib/schema";
import { useEtatRecette } from "@/lib/useEtatRecette";
import { useWakeLock } from "@/lib/useWakeLock";
import ListeEtapes from "./ListeEtapes";
import ListeIngredients from "./ListeIngredients";
import SelecteurPortions from "./SelecteurPortions";

type Props = {
  recette: Pick<Recette, "slug" | "portions" | "ingredients" | "etapes" | "ustensiles">;
  /** Contenu affiché sous les étapes (astuces), rendu côté serveur. */
  apresEtapes?: React.ReactNode;
};

type Onglet = "ingredients" | "etapes";

export default function RecetteInteractive({ recette, apresEtapes }: Props) {
  const { etat, setPortions, basculerIngredient, basculerEtape, recommencer } = useEtatRecette(
    recette.slug,
    recette.portions,
  );
  const cuisine = useWakeLock();
  const [onglet, setOnglet] = useState<Onglet>("ingredients");
  const haut = useRef<HTMLDivElement>(null);

  const nbEtapes = recette.etapes.length;
  const faites = etat.etapes.length;
  const pourcent = Math.round((faites / nbEtapes) * 100);
  const nbIngredients = recette.ingredients.length;

  const ouvrir = (o: Onglet) => {
    setOnglet(o);
    // Revient en haut de la section si on l'a dépassée.
    const el = haut.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  };

  const btn =
    "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition";

  const onglets: { id: Onglet; libelle: string; detail: string }[] = [
    {
      id: "ingredients",
      libelle: "Ingrédients",
      detail: `${etat.ingredients.length}/${nbIngredients}`,
    },
    { id: "etapes", libelle: "Étapes", detail: `${faites}/${nbEtapes}` },
  ];

  return (
    <div className={cuisine.actif ? "mode-cuisine" : undefined}>
      <div className="no-print mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={cuisine.actif}
          onClick={cuisine.basculer}
          className={`${btn} ${
            cuisine.actif ? "bg-brun text-jaune" : "bg-orange-fonce text-white hover:bg-brun"
          }`}
        >
          <span aria-hidden="true">{cuisine.actif ? "☀️" : "👩‍🍳"}</span>
          {cuisine.actif ? "Mode cuisine activé" : "Mode cuisine"}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className={`${btn} bg-white text-brun ring-1 ring-sable hover:ring-orange`}
        >
          <span aria-hidden="true">🖨️</span>
          <span className="max-sm:sr-only">Imprimer</span>
        </button>
        {(faites > 0 || etat.ingredients.length > 0 || etat.portions !== recette.portions) && (
          <button
            type="button"
            onClick={recommencer}
            className={`${btn} text-orange-fonce underline-offset-4 hover:underline`}
          >
            <span aria-hidden="true">↺</span>
            <span className="max-sm:sr-only">Recommencer</span>
          </button>
        )}
        {cuisine.actif && (
          <p className="w-full text-sm text-brun-doux" role="status">
            {cuisine.supporte
              ? "L'écran reste allumé et le texte est agrandi."
              : "Votre navigateur ne peut pas garder l'écran allumé ; le texte est agrandi."}
          </p>
        )}
      </div>

      {/* Onglets collants : mobile et tablette uniquement */}
      <div
        ref={haut}
        className="no-print sticky top-0 z-20 -mx-4 scroll-mt-0 bg-creme/95 px-4 pt-2 pb-2 backdrop-blur sm:-mx-6 sm:px-6 lg:hidden"
      >
        <div
          role="tablist"
          aria-label="Sections de la recette"
          className="flex gap-1 rounded-full bg-creme-fonce p-1"
        >
          {onglets.map((o) => {
            const actif = onglet === o.id;
            return (
              <button
                key={o.id}
                type="button"
                role="tab"
                id={`onglet-${o.id}`}
                aria-selected={actif}
                aria-controls={`panneau-${o.id}`}
                onClick={() => ouvrir(o.id)}
                className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full text-sm font-bold transition ${
                  actif ? "bg-white text-brun shadow-sm" : "text-brun-doux hover:text-brun"
                }`}
              >
                {o.libelle}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    actif ? "bg-orange text-brun" : "bg-sable/70"
                  }`}
                >
                  {o.detail}
                </span>
              </button>
            );
          })}
        </div>
        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-sable/70"
          role="progressbar"
          aria-label="Progression des étapes"
          aria-valuenow={pourcent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-jaune to-orange-vif transition-all duration-500"
            style={{ width: `${pourcent}%` }}
          />
        </div>
      </div>

      <div className="grille-recette mt-3 grid gap-6 lg:mt-0 lg:grid-cols-[minmax(300px,360px)_1fr] lg:gap-10">
        <div
          id="panneau-ingredients"
          role="tabpanel"
          aria-labelledby="onglet-ingredients"
          className={`panneau lg:sticky lg:top-4 lg:block lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto ${
            onglet === "ingredients" ? "" : "max-lg:hidden"
          }`}
        >
          <section
            aria-labelledby="titre-ingredients"
            className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-sable sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 id="titre-ingredients" className="text-xl font-bold">
                Ingrédients
              </h2>
              <div className="no-print">
                <SelecteurPortions valeur={etat.portions} onChange={setPortions} />
              </div>
              <p className="print-only">Pour {etat.portions} portions</p>
            </div>
            <ListeIngredients
              ingredients={recette.ingredients}
              portionsBase={recette.portions}
              portions={etat.portions}
              coches={etat.ingredients}
              onBasculer={basculerIngredient}
            />
          </section>

          <section
            aria-labelledby="titre-ustensiles"
            className="mt-4 rounded-2xl bg-creme-fonce/70 p-4 sm:p-5"
          >
            <h2 id="titre-ustensiles" className="mb-2 text-lg font-bold">
              Ustensiles
            </h2>
            <ul className="flex flex-wrap gap-1.5">
              {recette.ustensiles.map((u) => (
                <li key={u} className="rounded-full bg-white px-3 py-1 text-sm ring-1 ring-sable">
                  {u}
                </li>
              ))}
            </ul>
          </section>

          <button
            type="button"
            onClick={() => ouvrir("etapes")}
            className="no-print mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-orange-fonce font-bold text-white shadow-sm hover:bg-brun lg:hidden"
          >
            C&apos;est prêt, passer aux étapes <span aria-hidden="true">→</span>
          </button>
        </div>

        <div
          id="panneau-etapes"
          role="tabpanel"
          aria-labelledby="onglet-etapes"
          className={`panneau flex flex-col gap-8 lg:flex ${onglet === "etapes" ? "" : "max-lg:hidden"}`}
        >
          <section aria-labelledby="titre-etapes">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 id="titre-etapes" className="text-xl font-bold sm:text-2xl">
                Préparation
              </h2>
              <p className="no-print text-sm font-medium text-brun-doux" aria-live="polite">
                {faites === nbEtapes ? "🎉 Bon appétit !" : `${faites} / ${nbEtapes} étapes faites`}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="no-print mb-3 hidden h-1.5 overflow-hidden rounded-full bg-sable/70 lg:block"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-jaune to-orange-vif transition-all duration-500"
                style={{ width: `${pourcent}%` }}
              />
            </div>
            <ListeEtapes etapes={recette.etapes} faites={etat.etapes} onBasculer={basculerEtape} />
          </section>
          {apresEtapes}
        </div>
      </div>
    </div>
  );
}
