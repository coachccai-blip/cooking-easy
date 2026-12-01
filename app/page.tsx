import CatalogueRecettes from "@/components/CatalogueRecettes";
import { asset } from "@/lib/chemin";
import { getRecettes } from "@/lib/recettes";
import { resumer } from "@/lib/resume";

export default function Accueil() {
  const recettes = getRecettes().map(resumer);
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="relative mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-jaune via-orange to-orange px-5 py-5 shadow-sm sm:mt-6 sm:px-8 sm:py-7">
        <div
          aria-hidden="true"
          className="absolute -top-12 -right-8 h-40 w-40 rounded-full bg-jaune/50 blur-2xl"
        />
        <div className="relative flex items-center justify-between gap-6">
          <div className="max-w-3xl">
            <h1 className="text-2xl leading-tight font-bold text-brun sm:text-4xl">
              Des recettes simples,{" "}
              <span className="rounded-lg bg-creme box-decoration-clone px-1.5 text-orange-fonce">
                expliquées pas à pas
              </span>
            </h1>
            <p className="mt-2 text-base font-medium text-brun sm:text-lg">
              Choisissez un plat, cochez, suivez les étapes. Sans matériel spécial.
            </p>
          </div>
          <img
            src={asset("/logo-192.webp")}
            alt=""
            width={112}
            height={112}
            loading="lazy"
            className="hidden h-28 w-28 rotate-3 drop-shadow-lg lg:block"
          />
        </div>
      </section>

      <CatalogueRecettes recettes={recettes} />
    </main>
  );
}
