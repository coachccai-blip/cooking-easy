import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/inter";
import "./globals.css";
import { asset } from "@/lib/chemin";
import InstallationApp from "@/components/InstallationApp";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl || "http://localhost:3000"),
  title: {
    default: "Cooking Easy — Des recettes simples, expliquées pas à pas",
    template: "%s · Cooking Easy",
  },
  description:
    "Des recettes maison simples, réalisables sans matériel spécialisé et expliquées pas à pas : ingrédients, étapes, temps et astuces.",
  applicationName: "Cooking Easy",
  appleWebApp: { capable: true, title: "Cooking Easy", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  // Pour les versions d'iOS antérieures à 17.
  other: { "apple-mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  themeColor: "#f28a1e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="flex min-h-screen flex-col">
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-brun focus:px-4 focus:py-3 focus:text-white"
        >
          Aller au contenu
        </a>
        <header role="banner" className="border-b border-sable bg-creme/95">
          <nav
            aria-label="Navigation principale"
            className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2 sm:px-6"
          >
            <Link
              href="/"
              className="flex min-h-11 items-center gap-2.5 rounded-xl whitespace-nowrap"
            >
              <img
                src={asset("/logo-96.webp")}
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 drop-shadow-sm"
              />
              <span className="font-titre text-lg font-bold text-brun min-[360px]:text-xl">
                Cooking <span className="text-orange-fonce">Easy</span>
              </span>
            </Link>
            <Link
              href="/a-propos/"
              className="flex min-h-11 items-center rounded-full px-3 font-medium whitespace-nowrap text-brun-doux hover:bg-creme-fonce hover:text-brun sm:px-4"
            >
              À propos
            </Link>
          </nav>
        </header>

        <InstallationApp />

        <div id="contenu" className="flex-1">
          {children}
        </div>

        <footer role="contentinfo" className="mt-16 bg-brun text-creme">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p>
              <span className="font-titre text-base font-bold">
                Cooking <span className="text-jaune">Easy</span>
              </span>{" "}
              — des recettes simples, expliquées pas à pas.
            </p>
            <p className="text-creme/80">Démo · 5 recettes</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
