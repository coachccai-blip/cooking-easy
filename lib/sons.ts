"use client";

/**
 * Bruitages synthétisés avec la Web Audio API : aucun fichier à charger,
 * fonctionne hors connexion. Le contexte audio est créé au premier geste.
 */

export type Son =
  | "coche" // ingrédient coché : « bloop » de bulle
  | "decoche" // retour en arrière : petit « tok » grave
  | "etape" // étape validée : carillon qui monte avec la progression
  | "pret" // tous les ingrédients prêts : arpège
  | "victoire" // recette terminée : fanfare + pétards de confettis
  | "plus" // portion ajoutée
  | "moins" // portion retirée
  | "onglet" // changement d'onglet : souffle
  | "recommencer" // remise à zéro : glissando descendant
  | "cuisine" // mode cuisine : montée « power-up »
  | "alarme"; // fin de minuteur

const CLE = "cooking-easy:son";
let ctx: AudioContext | null = null;
let sortie: GainNode | null = null;
const abonnes = new Set<(actif: boolean) => void>();

export function sonActif(): boolean {
  try {
    return localStorage.getItem(CLE) !== "off";
  } catch {
    return true;
  }
}

export function definirSon(actif: boolean) {
  try {
    localStorage.setItem(CLE, actif ? "on" : "off");
  } catch {
    /* ignoré */
  }
  abonnes.forEach((f) => f(actif));
}

export function abonnerSon(f: (actif: boolean) => void): () => void {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

function contexte(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    // Compresseur doux : sons ronds et sans saturation quand ils se superposent.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    sortie = ctx.createGain();
    sortie.gain.value = 0.55;
    sortie.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  return ctx;
}

/** Note avec enveloppe percussive (attaque rapide, décroissance exponentielle). */
function note(
  c: AudioContext,
  freq: number,
  debut: number,
  duree: number,
  {
    type = "sine",
    volume = 0.3,
    glisseVers,
    attaque = 0.005,
  }: { type?: OscillatorType; volume?: number; glisseVers?: number; attaque?: number } = {},
) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, debut);
  if (glisseVers) o.frequency.exponentialRampToValueAtTime(glisseVers, debut + duree * 0.6);
  g.gain.setValueAtTime(0.0001, debut);
  g.gain.exponentialRampToValueAtTime(volume, debut + attaque);
  g.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
  o.connect(g).connect(sortie!);
  o.start(debut);
  o.stop(debut + duree + 0.02);
}

/** Cloche : fondamentale + partiels inharmoniques légers, longue résonance. */
function cloche(c: AudioContext, freq: number, debut: number, volume = 0.28, duree = 0.9) {
  note(c, freq, debut, duree, { volume });
  note(c, freq * 2, debut, duree * 0.6, { volume: volume * 0.35 });
  note(c, freq * 3.01, debut, duree * 0.35, { volume: volume * 0.12, type: "triangle" });
  note(c, freq * 4.2, debut, duree * 0.18, { volume: volume * 0.06 });
}

let bruitBuffer: AudioBuffer | null = null;
function bruit(
  c: AudioContext,
  debut: number,
  duree: number,
  { de = 600, vers = 3000, q = 1.2, volume = 0.25 } = {},
) {
  if (!bruitBuffer) {
    bruitBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = bruitBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = c.createBufferSource();
  s.buffer = bruitBuffer;
  const f = c.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = q;
  f.frequency.setValueAtTime(de, debut);
  f.frequency.exponentialRampToValueAtTime(vers, debut + duree);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, debut);
  g.gain.exponentialRampToValueAtTime(volume, debut + duree * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
  s.connect(f).connect(g).connect(sortie!);
  s.start(debut);
  s.stop(debut + duree + 0.02);
}

// Gamme pentatonique (do majeur) : toujours harmonieuse, quelle que soit la suite.
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];

/**
 * Joue un bruitage. `niveau` module la hauteur (ex. rang de l'étape) pour que
 * la progression « monte » et donne envie de continuer.
 */
export function jouer(son: Son, { niveau = 0, forcer = false } = {}) {
  if (!forcer && !sonActif()) return;
  const c = contexte();
  if (!c || !sortie) return;
  const t = c.currentTime + 0.01;

  switch (son) {
    case "coche": {
      // Bulle qui éclate : glissando montant très court + petit clic brillant.
      const base = 520 + (niveau % 6) * 60;
      note(c, base, t, 0.16, { volume: 0.32, glisseVers: base * 2.1 });
      note(c, base * 3, t, 0.05, { volume: 0.08, type: "triangle" });
      break;
    }
    case "decoche":
      note(c, 420, t, 0.12, { volume: 0.2, glisseVers: 240 });
      break;
    case "etape": {
      const i = Math.min(niveau, PENTA.length - 1);
      cloche(c, PENTA[i], t, 0.3, 0.8);
      cloche(c, PENTA[Math.min(i + 2, PENTA.length - 1)], t + 0.09, 0.22, 0.9);
      note(c, PENTA[i] * 4, t + 0.02, 0.12, { volume: 0.05 }); // scintillement
      break;
    }
    case "pret":
      [0, 2, 4, 5].forEach((k, n) => cloche(c, PENTA[k], t + n * 0.07, 0.22, 0.6));
      break;
    case "victoire": {
      // Fanfare : arpège do-mi-sol-do, puis accord tenu avec léger vibrato.
      const arpege = [523.25, 659.25, 783.99, 1046.5];
      arpege.forEach((f, n) => {
        note(c, f, t + n * 0.1, 0.35, { type: "triangle", volume: 0.25 });
        note(c, f * 2, t + n * 0.1, 0.2, { volume: 0.07 });
      });
      const tc = t + 0.45;
      [523.25, 659.25, 783.99, 1046.5].forEach((f) => {
        const o = c.createOscillator();
        const lfo = c.createOscillator();
        const lfoG = c.createGain();
        const g = c.createGain();
        o.type = "triangle";
        o.frequency.value = f;
        lfo.frequency.value = 5.5;
        lfoG.gain.value = f * 0.006;
        lfo.connect(lfoG).connect(o.frequency);
        g.gain.setValueAtTime(0.0001, tc);
        g.gain.exponentialRampToValueAtTime(0.13, tc + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, tc + 1.6);
        o.connect(g).connect(sortie!);
        o.start(tc);
        lfo.start(tc);
        o.stop(tc + 1.7);
        lfo.stop(tc + 1.7);
      });
      cloche(c, 2093, tc + 0.05, 0.12, 1.4);
      // Pétards de confettis.
      [0, 0.12, 0.3].forEach((d) =>
        bruit(c, t + d, 0.12, { de: 1800, vers: 500, q: 0.8, volume: 0.3 }),
      );
      bruit(c, tc, 1.2, { de: 6000, vers: 9000, q: 0.5, volume: 0.05 }); // pluie scintillante
      break;
    }
    case "plus":
      note(c, 880, t, 0.07, { type: "triangle", volume: 0.18, glisseVers: 1100 });
      break;
    case "moins":
      note(c, 660, t, 0.07, { type: "triangle", volume: 0.18, glisseVers: 520 });
      break;
    case "onglet":
      bruit(c, t, 0.18, { de: 500, vers: 2500, volume: 0.12 });
      break;
    case "recommencer":
      [4, 2, 0].forEach((k, n) => note(c, PENTA[k], t + n * 0.06, 0.18, { volume: 0.16 }));
      bruit(c, t, 0.25, { de: 3000, vers: 400, volume: 0.08 });
      break;
    case "cuisine":
      note(c, 330, t, 0.35, { type: "triangle", volume: 0.18, glisseVers: 990, attaque: 0.03 });
      cloche(c, 1318.51, t + 0.25, 0.15, 0.6);
      break;
    case "alarme":
      for (let r = 0; r < 4; r++) {
        cloche(c, 1046.5, t + r * 0.6, 0.35, 0.5);
        cloche(c, 1318.51, t + r * 0.6 + 0.15, 0.35, 0.5);
        cloche(c, 1567.98, t + r * 0.6 + 0.3, 0.3, 0.6);
      }
      break;
  }
}

/** Petite vibration (Android), en complément du son. */
export function vibrer(motif: number | number[]) {
  try {
    if (sonActif()) navigator.vibrate?.(motif);
  } catch {
    /* ignoré */
  }
}

/** Crée le contexte audio pendant un geste (nécessaire sur iOS pour un son différé). */
export function preparerAudio() {
  contexte();
}
