"use client";

import { useId } from "react";
import type { PortraitId } from "@/types/case";
import { photoSrcSet, portraitPhoto } from "@/lib/media";

interface Look {
  skin: string;
  hair: string;
  shirt: string;
  jacket: string;
  hairPath: string;
  glasses?: boolean;
  beard?: boolean;
  lines?: number;
  earrings?: boolean;
}

const LOOKS: Partial<Record<PortraitId, Look>> = {
  henrik: {
    skin: "#d6b39a",
    hair: "#b7b3ab",
    shirt: "#e8e6e1",
    jacket: "#22252b",
    hairPath: "M-46 -18 Q-50 -66 0 -70 Q50 -66 46 -18 Q40 -44 0 -48 Q-40 -44 -46 -18Z",
    glasses: true,
    lines: 3,
  },
  camilla: {
    skin: "#e2c0a6",
    hair: "#c9a46a",
    shirt: "#151515",
    jacket: "#2a1416",
    hairPath: "M-52 40 Q-62 -70 0 -72 Q62 -70 52 40 Q46 0 40 -30 Q0 -50 -40 -30 Q-46 0 -52 40Z",
    earrings: true,
    lines: 1,
  },
  mikkel: {
    skin: "#d9b69a",
    hair: "#3b2a1c",
    shirt: "#3b4048",
    jacket: "#2b2f36",
    hairPath: "M-46 -14 Q-52 -72 4 -72 Q54 -68 46 -14 Q44 -40 20 -46 Q-10 -56 -46 -14Z",
    beard: true,
  },
  jonas: {
    skin: "#d4ae92",
    hair: "#5d5a55",
    shirt: "#dfe3e8",
    jacket: "#14171c",
    hairPath: "M-46 -20 Q-46 -70 0 -70 Q46 -70 46 -20 Q44 -50 10 -52 Q-30 -54 -46 -20Z",
    lines: 2,
  },
  sofie: {
    skin: "#e6c5ac",
    hair: "#5a3a22",
    shirt: "#c9ccd2",
    jacket: "#30343b",
    hairPath: "M-50 30 Q-58 -72 0 -72 Q58 -72 50 30 Q48 -10 36 -36 Q0 -56 -30 -40 Q-48 -10 -50 30Z",
  },
};

/** Stylised identification portrait (studio lighting, neutral backdrop). */
export function Portrait({ id, className = "" }: { id: PortraitId; className?: string }) {
  const l = LOOKS[id] ?? LOOKS.jonas!;
  const uid = useId().replace(/:/g, "");
  const photo = portraitPhoto(id);
  if (photo) {
    return (
      <div className={`relative block aspect-[4/5] w-full overflow-hidden bg-ink-900 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
        <img src={photo} srcSet={photoSrcSet(photo, 320, 640)} sizes="(min-width: 768px) 240px, 50vw" alt={`Portræt: ${id}`} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-top" />
      </div>
    );
  }
  return (
    <svg viewBox="0 0 240 300" className={`block w-full h-auto ${className}`} role="img" aria-label={`Portræt: ${id}`}>
      <defs>
        <radialGradient id={`bg${uid}`} cx="50%" cy="35%" r="70%">
          <stop offset="0" stopColor="#4a4f57" />
          <stop offset="1" stopColor="#1a1d21" />
        </radialGradient>
        <linearGradient id={`light${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
        <filter id={`gr${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0.15" />
          </feComponentTransfer>
        </filter>
      </defs>
      <rect width="240" height="300" fill={`url(#bg${uid})`} />
      {[60, 100, 140, 180, 220, 260].map((y) => (
        <line key={y} x1="0" y1={y} x2="14" y2={y} stroke="#8b9099" strokeOpacity="0.35" />
      ))}
      <g transform="translate(120 140)">
        {/* shoulders */}
        <path d="M-110 170 Q-100 70 -40 58 L40 58 Q100 70 110 170Z" fill={l.jacket} />
        <path d="M-26 58 L0 110 L26 58Z" fill={l.shirt} />
        {/* neck */}
        <rect x="-18" y="30" width="36" height="34" fill={l.skin} />
        <rect x="-18" y="48" width="36" height="12" fill="#000" opacity="0.15" />
        {/* head */}
        <ellipse cx="0" cy="-10" rx="44" ry="54" fill={l.skin} />
        <ellipse cx="-44" cy="-6" rx="7" ry="12" fill={l.skin} />
        <ellipse cx="44" cy="-6" rx="7" ry="12" fill={l.skin} />
        {l.earrings && (
          <>
            <circle cx="-45" cy="10" r="3" fill="#e8d29a" />
            <circle cx="45" cy="10" r="3" fill="#e8d29a" />
          </>
        )}
        {l.beard && <path d="M-40 6 Q-38 46 0 50 Q38 46 40 6 Q30 30 0 32 Q-30 30 -40 6Z" fill={l.hair} opacity="0.8" />}
        {/* eyes */}
        <ellipse cx="-16" cy="-12" rx="6" ry="3.5" fill="#2a2420" />
        <ellipse cx="16" cy="-12" rx="6" ry="3.5" fill="#2a2420" />
        <path d="M-26 -22 Q-16 -27 -6 -22" stroke={l.hair} strokeWidth="3" fill="none" />
        <path d="M6 -22 Q16 -27 26 -22" stroke={l.hair} strokeWidth="3" fill="none" />
        {l.glasses && (
          <g stroke="#1b1b1b" strokeWidth="2.5" fill="none">
            <rect x="-30" y="-22" width="24" height="18" rx="4" />
            <rect x="6" y="-22" width="24" height="18" rx="4" />
            <line x1="-6" y1="-14" x2="6" y2="-14" />
          </g>
        )}
        <path d="M0 -8 L-5 12 L4 12" stroke="#000" strokeOpacity="0.25" strokeWidth="2" fill="none" />
        <path d="M-12 26 Q0 30 12 26" stroke="#7a4a3a" strokeWidth="3" fill="none" />
        {Array.from({ length: l.lines ?? 0 }).map((_, i) => (
          <path key={i} d={`M-14 ${-36 - i * 5} Q0 ${-39 - i * 5} 14 ${-36 - i * 5}`} stroke="#000" strokeOpacity="0.15" strokeWidth="1.5" fill="none" />
        ))}
        <path d={l.hairPath} fill={l.hair} />
        <ellipse cx="0" cy="-10" rx="44" ry="54" fill={`url(#light${uid})`} />
      </g>
      <rect width="240" height="300" filter={`url(#gr${uid})`} />
    </svg>
  );
}
