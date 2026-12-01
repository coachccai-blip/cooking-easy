import type { Metadata } from "next";
import Link from "next/link";
import { asset } from "@/lib/chemin";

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
        <p className="text-brun-doux text-base">
          Ceci est une démo de 5 recettes ; d&apos;autres arriveront bientôt.
        </p>
      </div>
      <Link
        href="/"
        className="bg-orange-fonce hover:bg-brun mt-8 inline-flex min-h-11 items-center rounded-full px-6 font-semibold text-white"
      >
        Voir les recettes
      </Link>
    </main>
  );
}
