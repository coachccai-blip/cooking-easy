"use client";

import { useEffect, useRef, useState } from "react";
import { formaterChrono } from "@/lib/minuteur";
import { IconeSablier } from "./Icones";
import { jouer, preparerAudio } from "@/lib/sons";

type Statut = "arret" | "en-cours" | "pause" | "termine";

type Props = { minutes: number; etape: number };

export default function Minuteur({ minutes, etape }: Props) {
  const total = minutes * 60;
  const [statut, setStatut] = useState<Statut>("arret");
  const [restant, setRestant] = useState(total);
  const fin = useRef<number>(0);

  useEffect(() => {
    if (statut !== "en-cours") return;
    const tic = () => {
      const r = (fin.current - Date.now()) / 1000;
      if (r <= 0) {
        setRestant(0);
        setStatut("termine");
        // L'alarme sonne même si les bruitages sont coupés : c'est une fonction utile.
        jouer("alarme", { forcer: true });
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
    preparerAudio();
    jouer("plus");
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
        className="alerte-minuteur secousse flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3 font-bold text-brun"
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
      <span className="min-w-20 rounded-full bg-brun px-4 py-2 text-center font-titre text-xl font-bold text-jaune tabular-nums">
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
