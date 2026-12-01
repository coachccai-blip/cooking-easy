"use client";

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

export default function RecetteInteractive({ recette, apresEtapes }: Props) {
  const { etat, setPortions, basculerIngredient, basculerEtape, recommencer } = useEtatRecette(
    recette.slug,
    recette.portions,
  );
  const cuisine = useWakeLock();
  const progression = etat.etapes.length;

  const btn =
    "inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition";

  return (
    <div className={cuisine.actif ? "mode-cuisine" : undefined}>
      <div className="no-print mb-6 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={cuisine.actif}
          onClick={cuisine.basculer}
          className={`${btn} ${
            cuisine.actif ? "bg-brun text-jaune" : "bg-orange-fonce hover:bg-brun text-white"
          }`}
        >
          <span aria-hidden="true">👩‍🍳</span>
          {cuisine.actif ? "Quitter le mode cuisine" : "Mode cuisine"}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className={`${btn} text-brun ring-sable hover:ring-orange bg-white ring-2`}
        >
          <span aria-hidden="true">🖨️</span>
          Imprimer
        </button>
        <button
          type="button"
          onClick={recommencer}
          className={`${btn} text-orange-fonce underline-offset-4 hover:underline`}
        >
          Recommencer
        </button>
        {cuisine.actif && (
          <p className="text-brun-doux w-full text-sm" role="status">
            {cuisine.supporte
              ? "L'écran restera allumé tant que cette page est ouverte."
              : "Votre navigateur ne permet pas de garder l'écran allumé ; le texte est agrandi."}
          </p>
        )}
      </div>

      <div className="grille-recette grid gap-8 lg:grid-cols-[minmax(300px,380px)_1fr] lg:gap-10">
        <aside className="lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:self-start lg:overflow-y-auto">
          <section
            aria-labelledby="titre-ingredients"
            className="bg-creme-fonce/70 rounded-3xl p-5 sm:p-6"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 id="titre-ingredients" className="text-2xl font-bold">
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

          <section aria-labelledby="titre-ustensiles" className="mt-6 px-1">
            <h2 id="titre-ustensiles" className="mb-2 text-xl font-bold">
              Ustensiles
            </h2>
            <ul className="marker:text-orange list-disc space-y-1 pl-5">
              {recette.ustensiles.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </section>
        </aside>

        <div className="flex flex-col gap-10">
          <section aria-labelledby="titre-etapes">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="titre-etapes" className="text-2xl font-bold">
                Préparation
              </h2>
              <p className="no-print text-brun-doux text-sm" aria-live="polite">
                {progression} / {recette.etapes.length} étapes faites
              </p>
            </div>
            <p className="no-print text-brun-doux mb-4 text-sm">
              Touchez une étape pour la marquer comme faite.
            </p>
            <ListeEtapes etapes={recette.etapes} faites={etat.etapes} onBasculer={basculerEtape} />
          </section>
          {apresEtapes}
        </div>
      </div>
    </div>
  );
}
