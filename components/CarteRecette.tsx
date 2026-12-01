import Link from "next/link";
import { srcPhoto } from "@/lib/chemin";
import { formaterDuree, tempsTotal } from "@/lib/filtres";
import type { RecetteResume } from "@/lib/resume";
import BadgeReussite from "./BadgeReussite";
import { IconeHorloge, IconePersonnes, IconeToque } from "./Icones";

type Props = { recette: RecetteResume; titreNiveau?: "h2" | "h3" };

/**
 * Carte compacte : petite vignette à gauche, infos à droite.
 * Toute la carte est cliquable (le lien du titre la recouvre).
 */
export default function CarteRecette({ recette, titreNiveau = "h2" }: Props) {
  const Titre = titreNiveau;
  const total = tempsTotal(recette);
  return (
    <article className="group relative flex h-full items-center gap-4 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-sable transition focus-within:ring-2 focus-within:ring-orange-vif hover:-translate-y-0.5 hover:shadow-md hover:ring-orange/60">
      <div
        className="h-24 w-24 shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-28"
        style={{ backgroundColor: recette.couleur }}
      >
        <img
          {...srcPhoto(recette.image, 112)}
          alt={recette.imageAlt}
          width={112}
          height={112}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition duration-300 group-hover:scale-110"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold tracking-wider text-orange-fonce uppercase">
          {recette.categorie}
          {recette.tags.includes("végétarien") && (
            <span className="rounded-full bg-basilic px-2 py-0.5 text-[0.65rem] tracking-normal text-white normal-case">
              végé
            </span>
          )}
          <BadgeReussite slug={recette.slug} />
        </p>
        <Titre className="text-lg leading-snug font-bold">
          <Link
            href={`/recettes/${recette.slug}/`}
            className="after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus:outline-none"
          >
            {recette.titre}
          </Link>
        </Titre>
        <ul className="flex flex-wrap gap-x-3 gap-y-0.5 text-sm text-brun-doux">
          <li className="flex items-center gap-1">
            <IconeHorloge />
            <span className="sr-only">Temps total :</span>
            {formaterDuree(total)}
            {recette.tempsRepos && recette.tempsRepos >= 60 ? (
              <span className="text-xs">+ repos</span>
            ) : null}
          </li>
          <li className="flex items-center gap-1">
            <IconeToque />
            <span className="sr-only">Difficulté :</span>
            {recette.difficulte}
          </li>
          <li className="flex items-center gap-1">
            <IconePersonnes />
            <span className="sr-only">Portions :</span>
            {recette.portions}
          </li>
        </ul>
      </div>
      <span
        aria-hidden="true"
        className="pr-1 text-2xl text-sable transition group-hover:translate-x-0.5 group-hover:text-orange-fonce"
      >
        ›
      </span>
    </article>
  );
}
