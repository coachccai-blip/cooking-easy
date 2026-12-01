"use client";

import { ajusterIngredient, grouperIngredients } from "@/lib/portions";
import type { Ingredient } from "@/lib/schema";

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
          {groupe && <h3 className="text-orange-fonce mb-2 text-lg font-bold">{groupe}</h3>}
          <ul className="flex flex-col">
            {items.map(({ item, index }) => {
              const aff = ajusterIngredient(item, portionsBase, portions);
              const id = `ingredient-${index}`;
              const coche = coches.includes(index);
              return (
                <li key={index} className="border-sable/70 border-b last:border-0">
                  <label
                    htmlFor={id}
                    className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5"
                  >
                    <input
                      id={id}
                      type="checkbox"
                      checked={coche}
                      onChange={() => onBasculer(index)}
                      className="accent-orange-fonce mt-0.5 h-6 w-6 shrink-0 cursor-pointer rounded"
                    />
                    <span className={coche ? "text-brun-doux line-through" : ""}>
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
