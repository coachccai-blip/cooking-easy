"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/lib/chemin";

/** Événement Chrome/Android permettant de déclencher l'installation. */
type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const CLE_MASQUE = "cooking-easy:installation-masquee";
const DUREE_MASQUE = 30 * 24 * 3600 * 1000; // 30 jours

function estInstallee(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function estIos(): boolean {
  const ua = navigator.userAgent;
  return /iPad|iPhone|iPod/.test(ua) || (ua.includes("Macintosh") && navigator.maxTouchPoints > 1);
}

function masqueRecemment(): boolean {
  try {
    const t = Number(localStorage.getItem(CLE_MASQUE));
    return Number.isFinite(t) && Date.now() - t < DUREE_MASQUE;
  } catch {
    return false;
  }
}

/** Icône « Partager » d'iOS (carré avec flèche vers le haut). */
export function IconePartagerIos({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 3v12M8 7l4-4 4 4" />
      <path d="M7 10H5v11h14V10h-2" />
    </svg>
  );
}

/** Étapes d'installation sur iPhone / iPad. */
export function EtapesIos() {
  return (
    <ol className="flex flex-col gap-3">
      <li className="flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange font-bold text-brun">
          1
        </span>
        <span>
          Touchez le bouton <strong>Partager</strong>{" "}
          <IconePartagerIos className="inline h-5 w-5 align-text-bottom text-[#007aff]" /> en bas de
          Safari (ou en haut sur iPad).
        </span>
      </li>
      <li className="flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange font-bold text-brun">
          2
        </span>
        <span>
          Faites défiler et choisissez <strong>« Sur l&apos;écran d&apos;accueil »</strong>{" "}
          <span
            aria-hidden="true"
            className="inline-block rounded border border-brun/40 px-1 text-sm leading-tight"
          >
            ＋
          </span>
          .
        </span>
      </li>
      <li className="flex items-center gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange font-bold text-brun">
          3
        </span>
        <span>
          Touchez <strong>Ajouter</strong> : l&apos;icône Cooking Easy apparaît sur votre écran
          d&apos;accueil.
        </span>
      </li>
    </ol>
  );
}

/**
 * Enregistre le service worker (mode hors connexion) et propose l'installation :
 * bouton natif sur Android / Chrome / Edge, mode d'emploi sur iPhone / iPad.
 */
export default function InstallationApp() {
  const [invite, setInvite] = useState<BeforeInstallPromptEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [visible, setVisible] = useState(false);
  const dialogue = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register(asset("/sw.js"), { scope: asset("/") }).catch(() => {});
    }

    if (estInstallee()) return;
    const masque = masqueRecemment();

    if (estIos()) {
      setIos(true);
      if (!masque) setVisible(true);
    }

    const surInvite = (e: Event) => {
      e.preventDefault();
      setInvite(e as BeforeInstallPromptEvent);
      if (!masqueRecemment()) setVisible(true);
    };
    const surInstallee = () => {
      setVisible(false);
      setInvite(null);
    };
    window.addEventListener("beforeinstallprompt", surInvite);
    window.addEventListener("appinstalled", surInstallee);
    return () => {
      window.removeEventListener("beforeinstallprompt", surInvite);
      window.removeEventListener("appinstalled", surInstallee);
    };
  }, []);

  const masquer = () => {
    setVisible(false);
    try {
      localStorage.setItem(CLE_MASQUE, String(Date.now()));
    } catch {
      /* ignoré */
    }
  };

  const installer = async () => {
    if (invite) {
      await invite.prompt();
      const choix = await invite.userChoice;
      setInvite(null);
      if (choix.outcome === "accepted") setVisible(false);
    } else if (ios) {
      dialogue.current?.showModal();
    }
  };

  if (!visible || (!invite && !ios)) return null;

  return (
    <>
      <div className="no-print border-b border-sable bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2 sm:px-6">
          <img
            src={asset("/icons/icon-192.png")}
            alt=""
            width={36}
            height={36}
            className="h-9 w-9 shrink-0"
          />
          <p className="min-w-0 flex-1 text-sm leading-snug">
            <strong>Installez l&apos;app</strong>
            <span className="text-brun-doux"> : accès en un geste, même hors connexion.</span>
          </p>
          <button
            type="button"
            onClick={installer}
            className="min-h-11 shrink-0 rounded-full bg-orange-fonce px-4 text-sm font-bold text-white hover:bg-brun"
          >
            Installer
          </button>
          <button
            type="button"
            onClick={masquer}
            aria-label="Ne plus proposer l'installation"
            className="flex h-11 w-9 shrink-0 items-center justify-center rounded-full text-xl text-brun-doux hover:text-brun"
          >
            ×
          </button>
        </div>
      </div>

      {ios && (
        <dialog
          ref={dialogue}
          aria-labelledby="titre-installation-ios"
          className="m-auto w-[min(92vw,26rem)] rounded-3xl bg-creme p-0 text-brun shadow-xl backdrop:bg-brun/50"
          onClick={(e) => {
            if (e.target === dialogue.current) dialogue.current?.close();
          }}
        >
          <div className="flex flex-col gap-4 p-5">
            <div className="flex items-center gap-3">
              <img
                src={asset("/icons/icon-192.png")}
                alt=""
                width={48}
                height={48}
                className="h-12 w-12"
              />
              <h2 id="titre-installation-ios" className="text-xl font-bold">
                Installer sur iPhone ou iPad
              </h2>
            </div>
            <EtapesIos />
            <form method="dialog">
              <button
                type="submit"
                className="min-h-11 w-full rounded-full bg-orange-fonce font-bold text-white hover:bg-brun"
              >
                J&apos;ai compris
              </button>
            </form>
          </div>
        </dialog>
      )}
    </>
  );
}
