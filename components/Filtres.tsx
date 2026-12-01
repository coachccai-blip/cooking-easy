"use client";

import { CATEGORIES } from "@/lib/schema";
import { FILTRES_DUREE, aucunFiltre, type CriteresFiltre } from "@/lib/filtres";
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
      className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold whitespace-nowrap transition sm:px-3.5 ${
        actif
          ? "border-brun bg-brun text-white"
          : "border-sable bg-white text-brun hover:border-orange"
      }`}
    >
      {actif && <span aria-hidden="true">✓</span>}
      {children}
    </button>
  );
}

const EMOJI: Record<string, string> = { Entrée: "🥣", Plat: "🍳", Dessert: "🍫" };

export default function Filtres({ criteres, onChange, onReinitialiser }: Props) {
  const vide = aucunFiltre(criteres);
  return (
    <div className="flex flex-col gap-2.5" role="search">
      <div className="relative">
        <label htmlFor="recherche" className="sr-only">
          Rechercher une recette par nom ou ingrédient
        </label>
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-brun-doux">
          <IconeLoupe />
        </span>
        <input
          id="recherche"
          type="search"
          value={criteres.recherche}
          onChange={(e) => onChange({ ...criteres, recherche: e.target.value })}
          placeholder="Plat ou ingrédient (ex. œuf)"
          autoComplete="off"
          enterKeyHint="search"
          className="h-12 w-full rounded-full border border-sable bg-white pr-4 pl-11 text-base text-brun shadow-sm placeholder:text-brun-doux/80 focus:border-orange focus:outline-none"
        />
      </div>

      {/* Catégories puis durées ; tout tient à l'écran, sans défilement horizontal */}
      <div className="flex flex-wrap items-center gap-2">
        <fieldset className="contents">
          <legend className="sr-only">Catégorie</legend>
          {CATEGORIES.map((c) => (
            <Puce
              key={c}
              actif={criteres.categories.includes(c)}
              onClick={() =>
                onChange({ ...criteres, categories: basculer(criteres.categories, c) })
              }
            >
              <span aria-hidden="true">{EMOJI[c]}</span>
              {c}
            </Puce>
          ))}
        </fieldset>
        <span aria-hidden="true" className="mx-1 hidden h-6 w-px shrink-0 bg-sable sm:block" />
        <fieldset className="contents">
          <legend className="sr-only">Durée</legend>
          {FILTRES_DUREE.map((d) => (
            <Puce
              key={d.id}
              actif={criteres.durees.includes(d.id)}
              onClick={() => onChange({ ...criteres, durees: basculer(criteres.durees, d.id) })}
            >
              <span aria-hidden="true" className="sm:hidden">
                {d.court}
              </span>
              <span className="max-sm:sr-only">{d.libelle}</span>
            </Puce>
          ))}
        </fieldset>
        {!vide && (
          <button
            type="button"
            onClick={onReinitialiser}
            className="flex min-h-11 shrink-0 items-center rounded-full px-3 text-sm font-semibold whitespace-nowrap text-orange-fonce underline underline-offset-4"
          >
            Tout afficher
          </button>
        )}
      </div>
    </div>
  );
}
