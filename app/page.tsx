import CatalogueRecettes from "@/components/CatalogueRecettes";
import { asset } from "@/lib/chemin";
import { getRecettes } from "@/lib/recettes";
import { resumer } from "@/lib/resume";

export default function Accueil() {
  const recettes = getRecettes().map(resumer);
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6">
      <section className="from-jaune via-orange to-orange text-brun relative my-6 overflow-hidden rounded-[2rem] bg-gradient-to-br px-6 py-10 shadow-md sm:my-10 sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="bg-jaune/40 absolute -top-16 -right-10 h-56 w-56 rounded-full blur-2xl"
        />
        <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h1 className="text-brun text-4xl leading-tight font-bold sm:text-5xl">
              Des recettes simples,{" "}
              <span className="bg-creme text-orange-fonce rounded-xl box-decoration-clone px-2">
                expliquées pas à pas
              </span>
            </h1>
            <p className="text-brun mt-4 max-w-md text-lg font-medium">
              Des plats du quotidien, faisables à la maison sans matériel spécialisé. Choisissez,
              suivez les étapes, régalez-vous.
            </p>
          </div>
          <img
            src={asset("/logo-192.webp")}
            srcSet={`${asset("/logo-192.webp")} 1x, ${asset("/logo-512.webp")} 2x`}
            alt="Logo Cooking Easy : une toque de chef entourée d'ingrédients"
            width={192}
            height={192}
            loading="lazy"
            className="hidden h-44 w-44 rotate-3 drop-shadow-xl sm:block lg:h-52 lg:w-52"
          />
        </div>
      </section>

      <CatalogueRecettes recettes={recettes} />
    </main>
  );
}
