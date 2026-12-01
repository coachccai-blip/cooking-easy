import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CarteRecette from "@/components/CarteRecette";
import RecetteInteractive from "@/components/RecetteInteractive";
import {
  IconeCouteau,
  IconeEuro,
  IconeFlamme,
  IconeHorloge,
  IconeToque,
} from "@/components/Icones";
import { srcPhoto, urlAbsolue } from "@/lib/chemin";
import { dureeIso, formaterDuree, recettesAssociees, tempsTotal } from "@/lib/filtres";
import { ajusterIngredient } from "@/lib/portions";
import { getRecette, getRecettes } from "@/lib/recettes";
import { resumer } from "@/lib/resume";
import type { Recette } from "@/lib/schema";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getRecettes().map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const recette = getRecette((await params).slug);
  if (!recette) return {};
  return {
    title: recette.titre,
    description: recette.description,
    openGraph: {
      title: recette.titre,
      description: recette.description,
      type: "article",
      locale: "fr_FR",
      images: [{ url: urlAbsolue(recette.image), alt: recette.imageAlt }],
    },
  };
}

function donneesStructurees(r: Recette) {
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: r.titre,
    description: r.description,
    image: [urlAbsolue(r.image)],
    recipeCategory: r.categorie,
    recipeCuisine: "Française",
    keywords: r.tags.join(", "),
    recipeYield: `${r.portions} portions`,
    prepTime: dureeIso(r.tempsPreparation),
    cookTime: dureeIso(r.tempsCuisson),
    totalTime: dureeIso(tempsTotal(r) + (r.tempsRepos ?? 0)),
    tool: r.ustensiles.map((u) => ({ "@type": "HowToTool", name: u })),
    recipeIngredient: r.ingredients.map((i) => ajusterIngredient(i, r.portions, r.portions).texte),
    recipeInstructions: r.etapes.map((e, n) => ({
      "@type": "HowToStep",
      position: n + 1,
      text: e.texte,
    })),
  };
}

function Info({
  libelle,
  valeur,
  icone,
}: {
  libelle: string;
  valeur: string;
  icone: React.ReactNode;
}) {
  return (
    <div className="grid shrink-0 grid-cols-[auto_1fr] items-center gap-x-2 rounded-xl bg-white px-3 py-2 leading-tight ring-1 ring-sable">
      <dt className="contents">
        <span aria-hidden="true" className="row-span-2 text-orange-fonce">
          {icone}
        </span>
        <span className="text-[0.7rem] font-semibold tracking-wide text-brun-doux uppercase">
          {libelle}
        </span>
      </dt>
      <dd className="col-start-2 text-sm font-bold">{valeur}</dd>
    </div>
  );
}

export default async function PageRecette({ params }: Params) {
  const recette = getRecette((await params).slug);
  if (!recette) notFound();

  const associees = recettesAssociees(recette, getRecettes()).map(resumer);
  const total = tempsTotal(recette);

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(donneesStructurees(recette)).replace(/</g, "\\u003c"),
        }}
      />

      <nav aria-label="Fil d'Ariane" className="no-print pt-2 text-sm">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-1 font-medium text-brun-doux underline-offset-4 hover:text-orange-fonce hover:underline"
        >
          <span aria-hidden="true">‹</span> Toutes les recettes
        </Link>
      </nav>

      <article>
        <header className="recette-hero flex items-start gap-4 sm:items-center sm:gap-6">
          <div
            className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl shadow-sm sm:h-36 sm:w-36 lg:h-44 lg:w-44"
            style={{ backgroundColor: recette.couleur }}
          >
            <img
              {...srcPhoto(recette.image, 176)}
              alt={recette.imageAlt}
              width={176}
              height={176}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wider text-orange-fonce uppercase">
              {recette.categorie}
              {recette.tags.includes("végétarien") && (
                <span className="rounded-full bg-basilic px-2 py-0.5 tracking-normal text-white normal-case">
                  végétarien
                </span>
              )}
            </p>
            <h1 className="mt-1 text-2xl leading-tight font-bold sm:text-4xl">{recette.titre}</h1>
            <p className="mt-2 hidden leading-relaxed text-brun-doux sm:block sm:text-lg">
              {recette.description}
            </p>
          </div>
        </header>
        <p className="mt-3 line-clamp-2 leading-relaxed text-brun-doux sm:hidden">
          {recette.description}
        </p>

        <dl className="infos-recette -mx-4 my-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden">
          <Info
            icone={<IconeHorloge />}
            libelle="Total"
            valeur={`${formaterDuree(total)}${recette.tempsRepos ? ` + ${formaterDuree(recette.tempsRepos)} repos` : ""}`}
          />
          <Info
            icone={<IconeCouteau />}
            libelle="Prép."
            valeur={formaterDuree(recette.tempsPreparation)}
          />
          <Info
            icone={<IconeFlamme />}
            libelle="Cuisson"
            valeur={formaterDuree(recette.tempsCuisson)}
          />
          <Info icone={<IconeToque />} libelle="Niveau" valeur={recette.difficulte} />
          <Info icone={<IconeEuro />} libelle="Coût" valeur={recette.cout} />
        </dl>

        <RecetteInteractive
          recette={recette}
          apresEtapes={
            <section
              aria-labelledby="titre-astuces"
              className="encart-astuces rounded-3xl border-2 border-jaune bg-jaune-clair/40 p-5 sm:p-6"
            >
              <h2 id="titre-astuces" className="mb-3 text-2xl font-bold">
                Astuces et variantes
              </h2>
              <ul className="flex flex-col gap-3">
                {recette.astuces.map((a) => (
                  <li key={a} className="flex gap-3 leading-relaxed">
                    <span aria-hidden="true" className="text-orange-fonce">
                      ★
                    </span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </section>
          }
        />
      </article>

      {associees.length > 0 && (
        <section aria-labelledby="titre-associees" className="no-print mt-12">
          <h2 id="titre-associees" className="mb-4 text-2xl font-bold">
            À essayer aussi
          </h2>
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {associees.map((r) => (
              <li key={r.slug}>
                <CarteRecette recette={r} titreNiveau="h3" />
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-full bg-orange-fonce px-6 font-semibold text-white hover:bg-brun"
            >
              Toutes les recettes
            </Link>
          </p>
        </section>
      )}
    </main>
  );
}
