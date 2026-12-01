type P = { className?: string };
const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
  viewBox: "0 0 24 24",
};
export const IconeHorloge = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);
export const IconePersonnes = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
    <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
  </svg>
);
export const IconeToque = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M7 14v5h10v-5" />
    <path d="M7 14a4 4 0 0 1-1-7.8A4.5 4.5 0 0 1 12 3a4.5 4.5 0 0 1 6 3.2A4 4 0 0 1 17 14" />
    <path d="M7 17h10" />
  </svg>
);
export const IconeLoupe = ({ className = "h-5 w-5" }: P) => (
  <svg {...base} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-4-4" />
  </svg>
);
export const IconeCoche = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} strokeWidth={3} className={className}>
    <path d="m5 12 5 5 9-10" />
  </svg>
);
export const IconeSablier = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9" />
  </svg>
);
export const IconeCouteau = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M3 21 15 9l3-3c2-2 3 1 1 3l-6 6H9" />
    <path d="M3 21l3-1" />
  </svg>
);
export const IconeFlamme = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 3s1-3 1-7Z" />
  </svg>
);
export const IconeEuro = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M17 6a7 7 0 1 0 0 12" />
    <path d="M4 10h9M4 14h9" />
  </svg>
);
export const IconeListe = ({ className = "h-4 w-4" }: P) => (
  <svg {...base} className={className}>
    <path d="M9 6h11M9 12h11M9 18h11" />
    <path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2" />
  </svg>
);
