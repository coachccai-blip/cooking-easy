"use client";

/**
 * Effets visuels légers, sans bibliothèque : confettis sur un canvas plein écran
 * et petites bulles de texte qui s'envolent.
 */

const COULEURS = ["#f28a1e", "#fdba03", "#e2510b", "#d93a1f", "#4f6e07", "#ffe7a3", "#ffffff"];

function mouvementReduit(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

type Particule = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  taille: number;
  couleur: string;
  forme: "rect" | "rond" | "etoile";
  vie: number;
  oscillation: number;
};

let canvas: HTMLCanvasElement | null = null;
let particules: Particule[] = [];
let anim = 0;

function preparerCanvas(): CanvasRenderingContext2D | null {
  if (!canvas) {
    canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    Object.assign(canvas.style, {
      position: "fixed",
      inset: "0",
      width: "100vw",
      height: "100vh",
      pointerEvents: "none",
      zIndex: "100",
    });
    document.body.appendChild(canvas);
  }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  const c = canvas.getContext("2d");
  c?.setTransform(dpr, 0, 0, dpr, 0, 0);
  return c;
}

function dessinerEtoile(c: CanvasRenderingContext2D, r: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rr = i % 2 ? r * 0.45 : r;
    c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  c.closePath();
  c.fill();
}

function boucle() {
  const c = canvas?.getContext("2d");
  if (!c || !canvas) return;
  c.clearRect(0, 0, window.innerWidth, window.innerHeight);
  particules = particules.filter((p) => p.vie > 0 && p.y < window.innerHeight + 40);
  for (const p of particules) {
    p.vy += 0.28; // gravité
    p.vx *= 0.985; // frottement de l'air
    p.vy *= 0.985;
    p.oscillation += 0.12;
    p.x += p.vx + Math.sin(p.oscillation) * 0.6;
    p.y += p.vy;
    p.rot += p.vrot;
    p.vie -= 1;
    c.save();
    c.globalAlpha = Math.min(1, p.vie / 30);
    c.translate(p.x, p.y);
    c.rotate(p.rot);
    c.fillStyle = p.couleur;
    if (p.forme === "rect") {
      // Effet « papier qui tourne » : la largeur varie avec la rotation.
      c.scale(1, Math.abs(Math.cos(p.oscillation)) + 0.2);
      c.fillRect(-p.taille / 2, -p.taille / 4, p.taille, p.taille / 2);
    } else if (p.forme === "rond") {
      c.beginPath();
      c.arc(0, 0, p.taille / 3, 0, Math.PI * 2);
      c.fill();
    } else {
      dessinerEtoile(c, p.taille / 2);
    }
    c.restore();
  }
  if (particules.length) {
    anim = requestAnimationFrame(boucle);
  } else {
    cancelAnimationFrame(anim);
    anim = 0;
    canvas.remove();
    canvas = null;
  }
}

/**
 * Lance une gerbe de confettis depuis (x, y) en pixels écran.
 * `angle` : direction en degrés (−90 = vers le haut), `dispersion` en degrés.
 */
export function confettis({
  x = window.innerWidth / 2,
  y = window.innerHeight / 2,
  nombre = 40,
  angle = -90,
  dispersion = 70,
  vitesse = 12,
  formes = ["rect", "rond", "etoile"] as Particule["forme"][],
  taille = 10,
} = {}) {
  if (typeof window === "undefined") return;
  const reduit = mouvementReduit();
  if (reduit) nombre = Math.ceil(nombre / 4);
  if (!preparerCanvas()) return;
  for (let i = 0; i < nombre; i++) {
    const a = ((angle + (Math.random() - 0.5) * dispersion) * Math.PI) / 180;
    const v = vitesse * (0.55 + Math.random() * 0.6);
    particules.push({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.3,
      taille: taille * (0.6 + Math.random() * 0.8),
      couleur: COULEURS[Math.floor(Math.random() * COULEURS.length)],
      forme: formes[Math.floor(Math.random() * formes.length)],
      vie: 90 + Math.random() * 80,
      oscillation: Math.random() * Math.PI * 2,
    });
  }
  if (!anim) anim = requestAnimationFrame(boucle);
}

/** Petite gerbe d'étincelles autour d'un élément (validation d'une case). */
export function etincelles(el: Element | null, nombre = 14) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  confettis({
    x: r.left + r.width / 2,
    y: r.top + r.height / 2,
    nombre,
    angle: -90,
    dispersion: 360,
    vitesse: 5,
    taille: 7,
    formes: ["etoile", "rond"],
  });
}

/** Grande explosion de fin de recette : trois canons + pluie. */
export function explosionFinale() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  confettis({ x: w / 2, y: h * 0.55, nombre: 120, dispersion: 100, vitesse: 17 });
  setTimeout(() => {
    confettis({ x: 0, y: h * 0.8, nombre: 70, angle: -60, dispersion: 40, vitesse: 19 });
    confettis({ x: w, y: h * 0.8, nombre: 70, angle: -120, dispersion: 40, vitesse: 19 });
  }, 250);
  setTimeout(() => {
    confettis({ x: w / 2, y: -20, nombre: 90, angle: 90, dispersion: 160, vitesse: 4 });
  }, 650);
}

const BRAVOS = ["Bien joué !", "Top !", "Parfait !", "Miam !", "Bravo !", "Super !", "Au top !"];

/** Bulle de texte qui s'envole depuis un élément (« +1 », « Bravo ! »…). */
export function bulle(el: Element | null, texte?: string) {
  if (!el || mouvementReduit()) return;
  const r = el.getBoundingClientRect();
  const b = document.createElement("span");
  b.setAttribute("aria-hidden", "true");
  b.className = "bulle-bravo";
  b.textContent = texte ?? BRAVOS[Math.floor(Math.random() * BRAVOS.length)];
  b.style.left = `${r.left + r.width / 2}px`;
  b.style.top = `${r.top}px`;
  document.body.appendChild(b);
  // Garde la bulle entièrement visible (elle est centrée sur sa position).
  const demi = b.offsetWidth / 2 + 8;
  const x = Math.min(Math.max(r.left + r.width / 2, demi), window.innerWidth - demi);
  b.style.left = `${x}px`;
  b.addEventListener("animationend", () => b.remove());
}
