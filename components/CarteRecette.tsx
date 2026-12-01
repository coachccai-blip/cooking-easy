import Link from "next/link";
import { asset } from "@/lib/chemin";
import { formaterDuree, tempsTotal } from "@/lib/filtres";
import type { RecetteResume } from "@/lib/resume";
import { IconeHorloge, IconePersonnes, IconeToque } from "./Icones";

type Props = { recette: RecetteResume; titreNiveau?: "h2" | "h3" };

/** Carte entièrement cliquable : le lien couvre toute la carte. */
export default function CarteRecette({ recette, titreNiveau = "h2" }: Props) {
  const Titre = titreNiveau;
  const total = tempsTotal(recette);
  return (
    <article className="group ring-sable focus-within:ring-orange-vif relative flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 transition focus-within:ring-2 hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-[4/3] overflow-hidden" style={{ backgroundColor: recette.couleur }}>
        <img
          src={asset(recette.image)}
          alt={recette.imageAlt}
          width={800}
          height={600}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-orange-fonce text-xs font-semibold tracking-wider uppercase">
          {recette.categorie}
        </p>
        <Titre className="text-xl leading-snug font-bold">
          <Link
            href={`/recettes/${recette.slug}/`}
            className="after:absolute after:inset-0 after:content-[''] focus:outline-none"
          >
            {recette.titre}
          </Link>
        </Titre>
        <ul className="text-brun-doux mt-auto flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <li className="flex items-center gap-1.5">
            <IconeHorloge />
            <span className="sr-only">Temps total :</span>
            {formaterDuree(total)}
            {recette.tempsRepos ? ` + ${formaterDuree(recette.tempsRepos)} de repos` : ""}
          </li>
          <li className="flex items-center gap-1.5">
            <IconeToque />
            <span className="sr-only">Difficulté :</span>
            {recette.difficulte}
          </li>
          <li className="flex items-center gap-1.5">
            <IconePersonnes />
            {recette.portions} portions
          </li>
        </ul>
      </div>
    </article>
  );
}
