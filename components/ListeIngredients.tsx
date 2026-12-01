"use client";

import { ajusterIngredient, grouperIngredients } from "@/lib/portions";
import type { Ingredient } from "@/lib/schema";
import { photo } from "@/lib/chemin";

type Props = {
  ingredients: Ingredient[];
  portionsBase: number;
  portions: number;
  coches: number[];
  /** `cible` : la case cliquée, pour y faire partir les étincelles. */
  onBasculer: (index: number, cible: Element | null) => void;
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
                    className="group flex min-h-11 cursor-pointer items-center gap-3 rounded-lg py-1.5 active:bg-creme-fonce/60"
                  >
                    <input
                      id={id}
                      type="checkbox"
                      checked={coche}
                      onChange={(e) =>
                        onBasculer(index, e.currentTarget.nextElementSibling ?? e.currentTarget)
                      }
                      className="peer sr-only"
                    />
                    {/* Case dessinée : animation « pop » et coche tracée */}
                    <span
                      aria-hidden="true"
                      className={`case flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 transition-colors duration-200 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-orange-vif ${
                        coche
                          ? "case-cochee border-basilic bg-basilic"
                          : "border-sable bg-white group-hover:border-orange"
                      }`}
                    >
                      {coche && (
                        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none">
                          <path
                            d="m5 12.5 4.5 4.5L19 7.5"
                            stroke="white"
                            strokeWidth={3.2}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="trace-coche"
                          />
                        </svg>
                      )}
                    </span>
                    <span
                      className={`barre-texte flex-1 transition-colors duration-300 ${
                        coche ? "barre text-brun-doux" : ""
                      }`}
                    >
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
                        className={`no-print h-11 w-11 shrink-0 rounded-full object-cover shadow-sm ring-2 ring-white transition duration-300 ${
                          coche ? "scale-90 opacity-40 grayscale" : ""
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
