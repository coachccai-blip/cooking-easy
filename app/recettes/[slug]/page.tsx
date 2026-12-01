import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CarteRecette from "@/components/CarteRecette";
import RecetteInteractive from "@/components/RecetteInteractive";
import { asset } from "@/lib/chemin";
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
      images: [{ url: asset(recette.image), alt: recette.imageAlt }],
    },
  };
}

function donneesStructurees(r: Recette) {
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: r.titre,
    description: r.description,
    image: [asset(r.image)],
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

function Info({ libelle, valeur }: { libelle: string; valeur: string }) {
  return (
    <div className="ring-sable flex flex-col rounded-2xl bg-white px-4 py-3 ring-1">
      <dt className="text-brun-doux text-xs font-semibold tracking-wide uppercase">{libelle}</dt>
      <dd className="font-titre text-lg font-bold">{valeur}</dd>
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

      <nav aria-label="Fil d'Ariane" className="no-print py-4 text-sm">
        <ol className="text-brun-doux flex flex-wrap items-center gap-1">
          <li>
            <Link
              href="/"
              className="hover:text-orange-fonce inline-flex min-h-11 items-center underline-offset-4 hover:underline"
            >
              Recettes
            </Link>
          </li>
          <li aria-hidden="true">›</li>
          <li aria-current="page" className="text-brun font-medium">
            {recette.titre}
          </li>
        </ol>
      </nav>

      <article>
        <header className="recette-hero grid items-center gap-6 md:grid-cols-2 md:gap-10">
          <div
            className="overflow-hidden rounded-[2rem] shadow-md"
            style={{ backgroundColor: recette.couleur }}
          >
            <img
              src={asset(recette.image)}
              alt={recette.imageAlt}
              width={800}
              height={600}
              fetchPriority="high"
              className="aspect-[4/3] h-auto w-full object-cover"
            />
          </div>
          <div>
            <p className="text-orange-fonce text-sm font-semibold tracking-wider uppercase">
              {recette.categorie}
            </p>
            <h1 className="mt-1 text-4xl leading-tight font-bold sm:text-5xl">{recette.titre}</h1>
            <p className="text-brun-doux mt-4 text-lg leading-relaxed">{recette.description}</p>
            {recette.tags.length > 0 && (
              <ul className="no-print mt-4 flex flex-wrap gap-2" aria-label="Mots-clés">
                {recette.tags.map((t) => (
                  <li
                    key={t}
                    className={`rounded-full px-3 py-1 text-sm font-medium ${
                      t === "végétarien" ? "bg-basilic text-white" : "bg-jaune-clair text-brun"
                    }`}
                  >
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </header>

        <dl className="infos-recette my-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Info libelle="Préparation" valeur={formaterDuree(recette.tempsPreparation)} />
          <Info libelle="Cuisson" valeur={formaterDuree(recette.tempsCuisson)} />
          <Info
            libelle="Temps total"
            valeur={`${formaterDuree(total)}${recette.tempsRepos ? ` + ${formaterDuree(recette.tempsRepos)} de repos` : ""}`}
          />
          <Info libelle="Difficulté" valeur={recette.difficulte} />
          <Info libelle="Portions" valeur={String(recette.portions)} />
          <Info libelle="Coût" valeur={recette.cout} />
        </dl>

        <RecetteInteractive
          recette={recette}
          apresEtapes={
            <section
              aria-labelledby="titre-astuces"
              className="encart-astuces border-jaune bg-jaune-clair/40 rounded-3xl border-2 p-5 sm:p-6"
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
        <section aria-labelledby="titre-associees" className="no-print mt-16">
          <h2 id="titre-associees" className="mb-6 text-3xl font-bold">
            À essayer aussi
          </h2>
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {associees.map((r) => (
              <li key={r.slug}>
                <CarteRecette recette={r} titreNiveau="h3" />
              </li>
            ))}
          </ul>
          <p className="mt-8 text-center">
            <Link
              href="/"
              className="bg-orange-fonce hover:bg-brun inline-flex min-h-11 items-center rounded-full px-6 font-semibold text-white"
            >
              Toutes les recettes
            </Link>
          </p>
        </section>
      )}
    </main>
  );
}
