"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Garde l'écran allumé via la Wake Lock API quand elle est disponible. */
export function useWakeLock() {
  const [actif, setActif] = useState(false);
  const [supporte, setSupporte] = useState(false);
  const verrou = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    setSupporte(typeof navigator !== "undefined" && "wakeLock" in navigator);
  }, []);

  const acquerir = useCallback(async () => {
    if (!("wakeLock" in navigator)) return;
    try {
      verrou.current = await navigator.wakeLock.request("screen");
      verrou.current.addEventListener("release", () => {
        verrou.current = null;
      });
    } catch {
      /* refusé (batterie faible, onglet masqué…) */
    }
  }, []);

  // Le verrou est relâché quand l'onglet est masqué : on le reprend au retour.
  useEffect(() => {
    if (!actif) return;
    acquerir();
    const auRetour = () => {
      if (document.visibilityState === "visible" && !verrou.current) acquerir();
    };
    document.addEventListener("visibilitychange", auRetour);
    return () => {
      document.removeEventListener("visibilitychange", auRetour);
      verrou.current?.release().catch(() => {});
      verrou.current = null;
    };
  }, [actif, acquerir]);

  return { actif, supporte, basculer: () => setActif((a) => !a) };
}
