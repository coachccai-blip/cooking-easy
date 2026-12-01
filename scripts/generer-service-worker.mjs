/**
 * Génère out/sw.js après le build : un service worker qui met en cache tout le site
 * (pages, scripts, styles, polices, photos web) pour qu'il fonctionne hors connexion.
 * Lancé automatiquement après `npm run build` (script « postbuild »).
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "out");
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Fichiers à pré-charger : tout sauf les grandes photos JPEG (partage). Les .txt (RSC) servent à la navigation interne. */
function lister(dossier) {
  return fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dossier, e.name);
    return e.isDirectory() ? lister(p) : [p];
  });
}

const fichiers = lister(OUT)
  .map((p) => "/" + path.relative(OUT, p).split(path.sep).join("/"))
  .filter((f) => !/\.map$/.test(f))
  .filter((f) => !(f.startsWith("/images/photos/") && f.endsWith(".jpg")))
  // Polices : seul le sous-ensemble latin sert ; les autres seront mis en cache si besoin.
  .filter((f) => !/\.woff2?$/.test(f) || /-latin-wght/.test(f))
  // Polyfills : chargés uniquement par les très vieux navigateurs.
  .filter((f) => !/\/polyfills-[^/]+\.js$/.test(f))
  .filter((f) => f !== "/sw.js" && f !== "/.nojekyll" && !f.startsWith("/404/"))
  // Les pages « dossier/index.html » sont servies à l'adresse « dossier/ ».
  .map((f) => (f.endsWith("/index.html") ? f.slice(0, -"index.html".length) : f))
  // Le navigateur demande « [slug] » sous la forme encodée « %5Bslug%5D ».
  .map((f) => encodeURI(f).replace(/\[/g, "%5B").replace(/\]/g, "%5D"))
  .sort();

const empreinte = crypto.createHash("sha256");
for (const f of lister(OUT).sort()) if (!f.endsWith("sw.js")) empreinte.update(fs.readFileSync(f));
const version = empreinte.digest("hex").slice(0, 12);

const sw = `// Généré par scripts/generer-service-worker.mjs — ne pas modifier.
const VERSION = ${JSON.stringify(version)};
const CACHE = "cooking-easy-" + VERSION;
const BASE = ${JSON.stringify(BASE)};
const PRECACHE = ${JSON.stringify(fichiers.map((f) => BASE + f))};

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cles) =>
        Promise.all(
          cles.filter((c) => c.startsWith("cooking-easy-") && c !== CACHE).map((c) => caches.delete(c)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(BASE + "/")) return;

  // Pages : réseau d'abord (contenu à jour), cache si hors connexion.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((rep) => {
          if (rep.ok) {
            const copie = rep.clone();
            caches.open(CACHE).then((c) => c.put(req, copie));
          }
          return rep;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE);
          const chemin = url.pathname.endsWith("/") ? url.pathname : url.pathname + "/";
          return (
            (await cache.match(chemin)) ||
            (await cache.match(BASE + "/404.html")) ||
            (await cache.match(BASE + "/"))
          );
        }),
    );
    return;
  }

  // Fichiers statiques : cache d'abord, puis réseau (et mise en cache).
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(
      (enCache) =>
        enCache ||
        fetch(req).then((rep) => {
          if (rep.ok && rep.type === "basic") {
            const copie = rep.clone();
            caches.open(CACHE).then((c) => c.put(req, copie));
          }
          return rep;
        }),
    ),
  );
});
`;

fs.writeFileSync(path.join(OUT, "sw.js"), sw);
const taille = fichiers.reduce((t, f) => {
  const local = decodeURI(f).replace(/%5B/g, "[").replace(/%5D/g, "]");
  const p = path.join(OUT, local.endsWith("/") ? local + "index.html" : local);
  return t + (fs.existsSync(p) ? fs.statSync(p).size : 0);
}, 0);
console.log(
  `Service worker : ${fichiers.length} fichiers en cache (${Math.round(taille / 1024)} Ko), version ${version}.`,
);
