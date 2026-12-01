"use client";

import { ajusterIngredient, grouperIngredients } from "@/lib/portions";
import type { Ingredient } from "@/lib/schema";
import { photo } from "@/lib/chemin";

type Props = {
  ingredients: Ingredient[];
  portionsBase: number;
  portions: number;
  coches: number[];
  onBasculer: (index: number) => void;
};

export default function ListeIngredients({
  ingredients,
  portionsBase,
  portions,
  coches,
  onBasculer,
}: Props) {
  const groupes = grouperIngredients(ingredients);
  return (
    <div className="flex flex-col gap-5">
      {groupes.map(({ groupe, items }) => (
        <div key={groupe ?? "_"}>
          {groupe && <h3 className="mb-2 text-lg font-bold text-orange-fonce">{groupe}</h3>}
          <ul className="flex flex-col">
            {items.map(({ item, index }) => {
              const aff = ajusterIngredient(item, portionsBase, portions);
              const id = `ingredient-${index}`;
              const coche = coches.includes(index);
              return (
                <li key={index} className="border-b border-sable/70 last:border-0">
                  <label
                    htmlFor={id}
                    className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5"
                  >
                    <input
                      id={id}
                      type="checkbox"
                      checked={coche}
                      onChange={() => onBasculer(index)}
                      className="h-6 w-6 shrink-0 cursor-pointer rounded accent-orange-fonce"
                    />
                    <span className={`flex-1 ${coche ? "text-brun-doux line-through" : ""}`}>
                      {aff.quantite ? (
                        <>
                          <strong className="font-semibold">{aff.quantite}</strong> {aff.nom}
                        </>
                      ) : (
                        <>
                          {aff.nom.charAt(0).toUpperCase() + aff.nom.slice(1)}
                          <span className="text-brun-doux">, selon le goût</span>
                        </>
                      )}
                    </span>
                    {item.image && (
                      <img
                        src={photo(item.image, 160)}
                        alt=""
                        width={44}
                        height={44}
                        loading="lazy"
                        decoding="async"
                        className={`no-print h-11 w-11 shrink-0 rounded-full object-cover shadow-sm ring-2 ring-white transition ${
                          coche ? "opacity-40 grayscale" : ""
                        }`}
                      />
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
