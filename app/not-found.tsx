import Link from "next/link";
import { asset } from "@/lib/chemin";

export default function PageIntrouvable() {
  return (
    <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-16 text-center">
      <img
        src={asset("/logo-192.webp")}
        alt=""
        width={120}
        height={120}
        className="mb-6 h-28 w-28 -rotate-6 drop-shadow-lg"
      />
      <p className="font-titre text-orange-fonce text-6xl font-bold">404</p>
      <h1 className="mt-2 text-3xl font-bold">Cette page n&apos;est pas au menu</h1>
      <p className="text-brun-doux mt-4 text-lg">
        La page que vous cherchez n&apos;existe pas ou a été déplacée.
      </p>
      <Link
        href="/"
        className="bg-orange-fonce hover:bg-brun mt-8 inline-flex min-h-11 items-center rounded-full px-6 font-semibold text-white"
      >
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
