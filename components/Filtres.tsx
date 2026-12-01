"use client";

import { CATEGORIES, type Categorie } from "@/lib/schema";
import { FILTRES_DUREE, type CriteresFiltre, type FiltreDuree } from "@/lib/filtres";
import { IconeLoupe } from "./Icones";

type Props = {
  criteres: CriteresFiltre;
  onChange: (c: CriteresFiltre) => void;
  onReinitialiser: () => void;
};

function basculer<T>(liste: T[], valeur: T): T[] {
  return liste.includes(valeur) ? liste.filter((v) => v !== valeur) : [...liste, valeur];
}

function Puce({
  actif,
  onClick,
  children,
}: {
  actif: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={actif}
      onClick={onClick}
      className={`min-h-11 rounded-full border-2 px-4 text-sm font-semibold transition ${
        actif
          ? "border-orange bg-orange text-brun shadow-sm"
          : "border-sable text-brun-doux hover:border-orange hover:text-brun bg-white"
      }`}
    >
      {children}
    </button>
  );
}

export default function Filtres({ criteres, onChange, onReinitialiser }: Props) {
  const aucun =
    criteres.categories.length === 0 && criteres.durees.length === 0 && !criteres.recherche;
  return (
    <div className="flex flex-col gap-4" role="search">
      <div className="relative">
        <label htmlFor="recherche" className="sr-only">
          Rechercher une recette par nom ou ingrédient
        </label>
        <span className="text-brun-doux pointer-events-none absolute top-1/2 left-4 -translate-y-1/2">
          <IconeLoupe />
        </span>
        <input
          id="recherche"
          type="search"
          value={criteres.recherche}
          onChange={(e) => onChange({ ...criteres, recherche: e.target.value })}
          placeholder="Une recette, un ingrédient… (ex. œuf)"
          autoComplete="off"
          className="border-sable text-brun placeholder:text-brun-doux/80 focus:border-orange h-13 w-full rounded-2xl border-2 bg-white pr-4 pl-12 text-base focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-6">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Catégorie</legend>
          {CATEGORIES.map((c: Categorie) => (
            <Puce
              key={c}
              actif={criteres.categories.includes(c)}
              onClick={() =>
                onChange({ ...criteres, categories: basculer(criteres.categories, c) })
              }
            >
              {c}
            </Puce>
          ))}
        </fieldset>
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Durée</legend>
          {FILTRES_DUREE.map((d: { id: FiltreDuree; libelle: string }) => (
            <Puce
              key={d.id}
              actif={criteres.durees.includes(d.id)}
              onClick={() => onChange({ ...criteres, durees: basculer(criteres.durees, d.id) })}
            >
              {d.libelle}
            </Puce>
          ))}
        </fieldset>
        <button
          type="button"
          onClick={onReinitialiser}
          disabled={aucun}
          className="text-orange-fonce disabled:text-brun-doux/70 min-h-11 rounded-full px-4 text-sm font-semibold underline-offset-4 hover:underline disabled:cursor-default disabled:no-underline"
        >
          Tout afficher
        </button>
      </div>
    </div>
  );
}
