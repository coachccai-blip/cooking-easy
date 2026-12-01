"use client";

import { useEffect, useRef, useState } from "react";
import { formaterChrono } from "@/lib/minuteur";
import { IconeSablier } from "./Icones";

type Statut = "arret" | "en-cours" | "pause" | "termine";

type Props = { minutes: number; etape: number };

/** Bip court répété, généré avec la Web Audio API (aucun fichier son). */
function sonner(ctx: AudioContext) {
  const debut = ctx.currentTime;
  for (let i = 0; i < 6; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = i % 2 ? 660 : 880;
    gain.gain.setValueAtTime(0.0001, debut + i * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.4, debut + i * 0.35 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, debut + i * 0.35 + 0.3);
    osc.connect(gain).connect(ctx.destination);
    osc.start(debut + i * 0.35);
    osc.stop(debut + i * 0.35 + 0.32);
  }
}

export default function Minuteur({ minutes, etape }: Props) {
  const total = minutes * 60;
  const [statut, setStatut] = useState<Statut>("arret");
  const [restant, setRestant] = useState(total);
  const fin = useRef<number>(0);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (statut !== "en-cours") return;
    const tic = () => {
      const r = (fin.current - Date.now()) / 1000;
      if (r <= 0) {
        setRestant(0);
        setStatut("termine");
        if (audio.current) sonner(audio.current);
        navigator.vibrate?.([400, 200, 400, 200, 400]);
      } else {
        setRestant(r);
      }
    };
    tic();
    const id = window.setInterval(tic, 250);
    return () => window.clearInterval(id);
  }, [statut]);

  const lancer = (depuis: number) => {
    // L'AudioContext doit être créé lors d'un geste de l'utilisateur.
    if (!audio.current && typeof window !== "undefined" && "AudioContext" in window) {
      audio.current = new AudioContext();
    }
    audio.current?.resume().catch(() => {});
    fin.current = Date.now() + depuis * 1000;
    setStatut("en-cours");
  };

  const arreter = () => {
    setStatut("arret");
    setRestant(total);
  };

  const btn =
    "inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition";

  if (statut === "arret") {
    return (
      <button
        type="button"
        onClick={() => lancer(total)}
        className={`${btn} bg-jaune text-brun hover:bg-orange`}
      >
        <IconeSablier />
        Lancer un minuteur ({formaterChrono(total)})
        <span className="sr-only"> pour l&apos;étape {etape}</span>
      </button>
    );
  }

  if (statut === "termine") {
    return (
      <div
        role="alert"
        className="alerte-minuteur text-brun flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 font-bold"
      >
        <span>⏰ Temps écoulé pour l&apos;étape {etape} !</span>
        <button type="button" onClick={arreter} className={`${btn} bg-brun text-white`}>
          OK
        </button>
      </div>
    );
  }

  return (
    <div
      className="flex flex-wrap items-center gap-2"
      role="timer"
      aria-label={`Minuteur de l'étape ${etape}`}
    >
      <span className="bg-brun font-titre text-jaune min-w-20 rounded-full px-4 py-2 text-center text-xl font-bold tabular-nums">
        {formaterChrono(restant)}
      </span>
      {statut === "en-cours" ? (
        <button
          type="button"
          onClick={() => {
            setRestant((fin.current - Date.now()) / 1000);
            setStatut("pause");
          }}
          className={`${btn} bg-creme-fonce text-brun hover:bg-sable`}
        >
          Pause
        </button>
      ) : (
        <button
          type="button"
          onClick={() => lancer(restant)}
          className={`${btn} bg-jaune text-brun hover:bg-orange`}
        >
          Reprendre
        </button>
      )}
      <button
        type="button"
        onClick={arreter}
        className={`${btn} text-orange-fonce underline-offset-4 hover:underline`}
      >
        Arrêter
      </button>
    </div>
  );
}
