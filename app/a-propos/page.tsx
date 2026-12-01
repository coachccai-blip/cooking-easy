import type { Metadata } from "next";
import Link from "next/link";
import { asset } from "@/lib/chemin";
import { EtapesIos } from "@/components/InstallationApp";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "Cooking Easy : des recettes du quotidien expliquées pas à pas, pensées pour la cuisine.",
};

export default function APropos() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <img
        src={asset("/logo-192.webp")}
        alt="Logo Cooking Easy"
        width={120}
        height={120}
        className="mb-6 h-28 w-28 drop-shadow-lg"
      />
      <h1 className="text-4xl font-bold">À propos</h1>
      <div className="mt-6 flex flex-col gap-4 text-lg leading-relaxed">
        <p>
          <strong>Cooking Easy</strong> réunit des recettes simples, réalisables à la maison avec un
          équipement de base. Chaque plat est expliqué pas à pas : une étape, une action.
        </p>
        <p>
          Le site est pensé pour être utilisé en cuisine, téléphone posé sur le plan de travail :
          gros texte, cases à cocher pour suivre où vous en êtes, minuteurs intégrés et un{" "}
          <em>mode cuisine</em> qui empêche l&apos;écran de se mettre en veille.
        </p>
        <p>
          Ajustez le nombre de portions et toutes les quantités se recalculent. Vos cases cochées
          restent enregistrées dans votre navigateur, rien n&apos;est envoyé ailleurs.
        </p>
        <p className="text-base text-brun-doux">
          Ceci est une démo de 5 recettes ; d&apos;autres arriveront bientôt.
        </p>
      </div>
      <section
        id="installer"
        aria-labelledby="titre-installer"
        className="mt-10 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sable sm:p-6"
      >
        <h2 id="titre-installer" className="text-2xl font-bold">
          Installer l&apos;application
        </h2>
        <p className="mt-2 text-brun-doux">
          Cooking Easy s&apos;installe comme une application : icône sur l&apos;écran
          d&apos;accueil, plein écran, et recettes disponibles même sans connexion.
        </p>
        <h3 className="mt-5 mb-3 text-lg font-bold">Sur iPhone ou iPad (Safari)</h3>
        <EtapesIos />
        <h3 className="mt-6 mb-2 text-lg font-bold">Sur Android (Chrome)</h3>
        <p>
          Touchez <strong>Installer</strong> dans le bandeau en haut du site, ou ouvrez le menu{" "}
          <strong>⋮</strong> puis <strong>« Installer l&apos;application »</strong> (ou « Ajouter à
          l&apos;écran d&apos;accueil »).
        </p>
      </section>

      <Link
        href="/"
        className="mt-8 inline-flex min-h-11 items-center rounded-full bg-orange-fonce px-6 font-semibold text-white hover:bg-brun"
      >
        Voir les recettes
      </Link>
    </main>
  );
}
