"use client";

import { useRef, useState } from "react";
import { bulle, confettis, etincelles, explosionFinale } from "@/lib/effets";
import { enregistrerReussite } from "@/lib/reussites";
import type { Recette } from "@/lib/schema";
import { jouer, vibrer } from "@/lib/sons";
import { useEtatRecette } from "@/lib/useEtatRecette";
import { useWakeLock } from "@/lib/useWakeLock";
import BoutonSon from "./BoutonSon";
import Celebration from "./Celebration";
import ListeEtapes from "./ListeEtapes";
import ListeIngredients from "./ListeIngredients";
import SelecteurPortions from "./SelecteurPortions";

type Props = {
  recette: Pick<Recette, "slug" | "titre" | "portions" | "ingredients" | "etapes" | "ustensiles">;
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
  const boutonEtapes = useRef<HTMLButtonElement>(null);
  // Les animations ne se jouent qu'après une action (pas au chargement de la page).
  const [interagi, setInteragi] = useState(false);
  const [fete, setFete] = useState<{ minutes: number | null; reussites: number } | null>(null);

  const nbEtapes = recette.etapes.length;
  const faites = etat.etapes.length;
  const pourcent = Math.round((faites / nbEtapes) * 100);
  const nbIngredients = recette.ingredients.length;

  const ouvrir = (o: Onglet) => {
    if (o !== onglet) jouer("onglet");
    setOnglet(o);
    // Revient en haut de la section si on l'a dépassée.
    const el = haut.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
  };

  const surIngredient = (i: number, cible: Element | null) => {
    setInteragi(true);
    const dejaCoche = etat.ingredients.includes(i);
    basculerIngredient(i);
    if (dejaCoche) {
      jouer("decoche");
      return;
    }
    const n = etat.ingredients.length + 1;
    jouer("coche", { niveau: n });
    vibrer(8);
    etincelles(cible, 10);
    if (n === nbIngredients) {
      // Tous les ingrédients sont prêts : petite fête et bouton mis en avant.
      setTimeout(() => {
        jouer("pret");
        vibrer([10, 40, 10]);
        bulle(cible, "Tout est prêt ! 👌");
        const b = boutonEtapes.current?.getBoundingClientRect();
        confettis({
          x: b && b.width ? b.left + b.width / 2 : window.innerWidth / 2,
          y: b && b.width ? b.top : window.innerHeight * 0.4,
          nombre: 45,
          vitesse: 12,
        });
      }, 160);
    }
  };

  const terminer = () => {
    const reussites = enregistrerReussite(recette.slug);
    const minutes = etat.debut ? Math.round((Date.now() - etat.debut) / 60000) : null;
    setTimeout(() => {
      explosionFinale();
      jouer("victoire");
      vibrer([30, 60, 30, 60, 160]);
      setFete({ minutes, reussites });
    }, 380);
  };

  const surEtape = (i: number, cible: Element | null) => {
    setInteragi(true);
    const dejaFaite = etat.etapes.includes(i);
    basculerEtape(i);
    if (dejaFaite) {
      jouer("decoche");
      return;
    }
    const n = etat.etapes.length + 1;
    jouer("etape", { niveau: n - 1 });
    vibrer(15);
    etincelles(cible, 18);
    if (n === nbEtapes) {
      terminer();
      return;
    }
    bulle(cible);
    // Fait défiler doucement jusqu'à l'étape suivante si elle est hors de vue.
    const suivante = recette.etapes.findIndex((_, k) => k !== i && !etat.etapes.includes(k));
    setTimeout(() => {
      const carte = document.querySelectorAll("#panneau-etapes .carte-etape")[suivante];
      const r = carte?.getBoundingClientRect();
      if (r && r.bottom > window.innerHeight * 0.85) {
        carte.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 450);
  };

  const toutRecommencer = () => {
    jouer("recommencer");
    recommencer();
    setFete(null);
    setOnglet("ingredients");
  };

  const changerPortions = (n: number) => {
    jouer(n > etat.portions ? "plus" : "moins");
    setPortions(n);
  };

  const basculerCuisine = () => {
    if (!cuisine.actif) jouer("cuisine");
    cuisine.basculer();
  };

  const toutPret = etat.ingredients.length === nbIngredients;
  const message =
    faites === nbEtapes
      ? "🎉 Bon appétit !"
      : faites === nbEtapes - 1
        ? "Dernière étape ! 💪"
        : faites === 0
          ? `${nbEtapes} étapes, c'est parti !`
          : `${faites} / ${nbEtapes} étapes faites`;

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
    <div
      className={`${cuisine.actif ? "mode-cuisine" : ""} ${interagi ? "animations-actives" : ""}`}
    >
      <div className="no-print mb-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={cuisine.actif}
          onClick={basculerCuisine}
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
        <BoutonSon className={`${btn} bg-white px-3 text-lg ring-1 ring-sable hover:ring-orange`} />
        {(faites > 0 || etat.ingredients.length > 0 || etat.portions !== recette.portions) && (
          <button
            type="button"
            onClick={toutRecommencer}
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
            className="barre-progression h-full rounded-full bg-gradient-to-r from-jaune to-orange-vif transition-all duration-500"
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
                <SelecteurPortions valeur={etat.portions} onChange={changerPortions} />
              </div>
              <p className="print-only">Pour {etat.portions} portions</p>
            </div>
            <ListeIngredients
              ingredients={recette.ingredients}
              portionsBase={recette.portions}
              portions={etat.portions}
              coches={etat.ingredients}
              onBasculer={surIngredient}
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
            ref={boutonEtapes}
            type="button"
            onClick={() => ouvrir("etapes")}
            className={`no-print mt-4 flex min-h-12 w-full ${toutPret ? "bouton-pret" : ""} items-center justify-center gap-2 rounded-full bg-orange-fonce font-bold text-white shadow-sm hover:bg-brun lg:hidden`}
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
                {message}
              </p>
            </div>
            <div
              aria-hidden="true"
              className="no-print mb-3 hidden h-1.5 overflow-hidden rounded-full bg-sable/70 lg:block"
            >
              <div
                className="barre-progression h-full rounded-full bg-gradient-to-r from-jaune to-orange-vif transition-all duration-500"
                style={{ width: `${pourcent}%` }}
              />
            </div>
            <ListeEtapes etapes={recette.etapes} faites={etat.etapes} onBasculer={surEtape} />
          </section>
          {apresEtapes}
        </div>
      </div>

      <Celebration
        ouvert={fete !== null}
        titre={recette.titre}
        minutes={fete?.minutes ?? null}
        reussites={fete?.reussites ?? 1}
        onFermer={() => setFete(null)}
        onRecommencer={toutRecommencer}
      />
    </div>
  );
}
