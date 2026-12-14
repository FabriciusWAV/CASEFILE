"use client";

import { useId } from "react";
import type { SceneId } from "@/types/case";
import { photoSrcSet, scenePhoto } from "@/lib/media";

/**
 * Procedurally drawn evidence imagery (SVG). Rendered with film grain,
 * vignette and flash falloff so it reads as photographic material.
 */
/**
 * @param sizes   rendered width hint for the browser's srcset choice (thumbnails pass e.g. "320px")
 * @param priority load eagerly with high priority – for the page's main (LCP) image
 */
export function Scene({ id, className = "", sizes = "(min-width: 1024px) 60vw, 100vw", priority = false }: { id: SceneId; className?: string; sizes?: string; priority?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const grain = `g${uid}`;
  const vig = `v${uid}`;
  const mono = id.startsWith("anpr");
  const photo = scenePhoto(id);
  if (photo) {
    const aspect = /(^|\s)aspect-/.test(className) ? "" : "aspect-[16/10]";
    return (
      <div className={`relative block w-full overflow-hidden bg-ink-900 ${aspect} ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
        <img
          src={photo}
          srcSet={photoSrcSet(photo, 672, 1344)}
          sizes={sizes}
          alt=""
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : "auto"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={mono ? { filter: "grayscale(1) contrast(1.15)" } : undefined}
        />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,transparent_55%,rgba(0,0,0,0.55)_100%)]" />
      </div>
    );
  }
  return (
    <svg viewBox="0 0 800 500" className={`block w-full h-auto ${className}`} role="img" aria-label={id} preserveAspectRatio="xMidYMid slice">
      <defs>
        <filter id={grain} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" result="n" />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0.22" />
          </feComponentTransfer>
          <feComposite in2="SourceGraphic" operator="over" />
        </filter>
        <radialGradient id={vig} cx="50%" cy="45%" r="75%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.75" />
        </radialGradient>
      </defs>
      <g style={mono ? { filter: "grayscale(1) contrast(1.2)" } : undefined}>{SCENES[id]?.() ?? null}</g>
      <rect width="800" height="500" fill={`url(#${vig})`} />
      <rect width="800" height="500" filter={`url(#${grain})`} opacity="0.55" fill="transparent" />
    </svg>
  );
}

const Marker = ({ x, y, n }: { x: number; y: number; n: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-14 12 L0 -14 L14 12 Z" fill="#e3b72f" stroke="#7a5d0c" strokeWidth="1.5" />
    <text x="0" y="8" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1b1606" fontFamily="Inter, sans-serif">
      {n}
    </text>
  </g>
);

/** Drawn fallbacks. Scenes added after the photo pass (smartwatch, alarm panel …) only exist as photos. */
const SCENES: Partial<Record<SceneId, () => React.ReactNode>> = {
  cover: () => (
    <>
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#05070b" />
          <stop offset="1" stopColor="#1a1f28" />
        </linearGradient>
        <radialGradient id="blue" cx="18%" cy="72%" r="40%">
          <stop offset="0" stopColor="#2b5cff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#2b5cff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="win" cx="50%" cy="50%" r="60%">
          <stop offset="0" stopColor="#f3c77a" />
          <stop offset="1" stopColor="#8a5a1d" />
        </radialGradient>
      </defs>
      <rect width="800" height="500" fill="url(#sky)" />
      {/* rain */}
      {Array.from({ length: 70 }).map((_, i) => (
        <line key={i} x1={(i * 53) % 800} y1={(i * 37) % 300} x2={((i * 53) % 800) - 6} y2={((i * 37) % 300) + 22} stroke="#9fb0c8" strokeOpacity="0.12" strokeWidth="1" />
      ))}
      {/* trees */}
      <path d="M0 300 Q60 200 120 280 Q170 190 230 270 L230 380 L0 380Z" fill="#07090c" />
      <path d="M560 290 Q620 180 690 270 Q740 200 800 260 L800 380 L560 380Z" fill="#07090c" />
      {/* villa */}
      <path d="M220 260 L400 160 L580 260 Z" fill="#101318" />
      <rect x="240" y="258" width="320" height="140" fill="#14181e" />
      <rect x="240" y="258" width="320" height="4" fill="#1d232b" />
      <rect x="275" y="290" width="44" height="58" fill="url(#win)" opacity="0.85" />
      <rect x="275" y="290" width="44" height="58" fill="none" stroke="#0b0d10" strokeWidth="3" />
      <line x1="297" y1="290" x2="297" y2="348" stroke="#0b0d10" strokeWidth="2" />
      <rect x="480" y="290" width="44" height="58" fill="#0b0e12" stroke="#0b0d10" strokeWidth="3" />
      <rect x="378" y="300" width="44" height="98" fill="#0a0c0f" />
      <rect x="352" y="196" width="30" height="34" fill="#0b0e12" />
      <rect x="418" y="196" width="30" height="34" fill="url(#win)" opacity="0.35" />
      {/* ground */}
      <rect y="396" width="800" height="104" fill="#0a0c0f" />
      <path d="M0 440 L800 420 L800 500 L0 500Z" fill="#0e1116" />
      <rect width="800" height="500" fill="url(#blue)" />
      {/* police tape */}
      <g transform="rotate(-8 400 430)">
        <rect x="-40" y="412" width="900" height="30" fill="#e3b72f" />
        {Array.from({ length: 5 }).map((_, i) => (
          <text key={i} x={i * 210 - 20} y="433" fontSize="15" fontWeight="800" letterSpacing="2" fill="#141006" fontFamily="Inter, sans-serif">
            POLITI · AFSPÆRRET ·
          </text>
        ))}
      </g>
    </>
  ),

  study: () => (
    <>
      <rect width="800" height="500" fill="#2b241d" />
      {/* back wall */}
      <rect width="800" height="190" fill="#3a3a36" />
      <rect y="186" width="800" height="6" fill="#211c17" />
      {/* parquet */}
      {Array.from({ length: 16 }).map((_, i) => (
        <line key={i} x1={i * 60 - 200} y1="192" x2={i * 90 - 500} y2="500" stroke="#1f1913" strokeWidth="2" />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <line key={`h${i}`} x1="0" y1={210 + i * 40} x2="800" y2={210 + i * 40} stroke="#241d16" strokeWidth="1" opacity="0.6" />
      ))}
      {/* safe open */}
      <rect x="120" y="70" width="90" height="80" fill="#1a1c1f" stroke="#4b4f55" strokeWidth="3" />
      <path d="M210 70 L250 80 L250 160 L210 150Z" fill="#55595f" />
      {/* bookshelf */}
      <rect x="560" y="20" width="200" height="300" fill="#2a2018" />
      {[60, 130, 200, 270].map((y) => (
        <rect key={y} x="560" y={y} width="200" height="8" fill="#1a130d" />
      ))}
      {Array.from({ length: 22 }).map((_, i) => (
        <rect key={i} x={566 + (i % 11) * 17} y={i < 11 ? 22 : 92} width="13" height="38" fill={["#5a2a25", "#2f3d4a", "#4b4430", "#26302a"][i % 4]} />
      ))}
      <rect x="620" y="170" width="40" height="30" fill="#2a2018" stroke="#d9d4c6" strokeDasharray="4 3" strokeWidth="1.5" />
      {/* desk */}
      <path d="M180 230 L470 230 L500 300 L150 300Z" fill="#3d2b1d" />
      <rect x="150" y="300" width="350" height="16" fill="#2b1e14" />
      <rect x="260" y="205" width="70" height="28" fill="#1c1f24" />
      <rect x="350" y="214" width="40" height="18" fill="#101215" />
      {/* drawers pulled */}
      <rect x="160" y="316" width="60" height="22" fill="#4a3424" />
      <rect x="430" y="316" width="60" height="22" fill="#4a3424" />
      {/* papers */}
      {[[220, 380, 12], [300, 410, -18], [420, 370, 30], [520, 420, -6], [160, 430, 20]].map(([x, y, r], i) => (
        <rect key={i} x={x} y={y} width="46" height="60" fill="#d9d3c4" opacity="0.85" transform={`rotate(${r} ${x} ${y})`} />
      ))}
      {/* body */}
      <g opacity="0.95">
        <ellipse cx="560" cy="380" rx="120" ry="34" fill="#15181d" transform="rotate(-14 560 380)" />
        <circle cx="660" cy="350" r="22" fill="#1b1e22" />
        <ellipse cx="652" cy="356" rx="36" ry="12" fill="#3a0f10" opacity="0.8" />
      </g>
      {/* side table with glasses */}
      <ellipse cx="90" cy="300" rx="50" ry="14" fill="#2b1e14" />
      <rect x="72" y="278" width="10" height="20" fill="#b9c3c9" opacity="0.6" />
      <rect x="96" y="280" width="10" height="18" fill="#b9c3c9" opacity="0.6" />
      <Marker x={620} y={430} n="1" />
      <Marker x={90} y={340} n="2" />
      <Marker x={470} y={350} n="3" />
      <Marker x={600} y={240} n="4" />
      <Marker x={165} y={180} n="7" />
    </>
  ),

  terrace: () => (
    <>
      <rect width="800" height="500" fill="#1d2126" />
      {/* door frame */}
      <rect x="250" y="30" width="300" height="400" fill="#e4e1d8" />
      <rect x="270" y="50" width="120" height="170" fill="#1b2a33" />
      <rect x="410" y="50" width="120" height="170" fill="#1b2a33" />
      <rect x="270" y="240" width="120" height="170" fill="#1b2a33" />
      <rect x="410" y="240" width="120" height="170" fill="#0c1013" />
      {/* broken pane */}
      <path d="M410 240 L530 240 L530 410 L410 410 Z" fill="#0c1013" />
      <path d="M410 240 L470 300 L455 330 L500 360 L530 330 L530 240Z" fill="#2a3b46" opacity="0.7" />
      <path d="M410 410 L440 370 L420 340 L410 350Z" fill="#2a3b46" opacity="0.7" />
      {[[470, 300, 520, 250], [470, 300, 410, 280], [470, 300, 455, 330], [455, 330, 420, 340], [455, 330, 500, 360]].map(([a, b, c, d], i) => (
        <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#cfe0ea" strokeWidth="1.2" opacity="0.6" />
      ))}
      <circle cx="400" cy="300" r="10" fill="#9a8f78" />
      <rect x="392" y="296" width="30" height="8" rx="3" fill="#b8ab8e" />
      {/* flagstones */}
      <rect y="430" width="800" height="70" fill="#3a3c3e" />
      {Array.from({ length: 9 }).map((_, i) => (
        <line key={i} x1={i * 100} y1="430" x2={i * 100 - 30} y2="500" stroke="#26282a" strokeWidth="3" />
      ))}
      <line x1="0" y1="465" x2="800" y2="465" stroke="#26282a" strokeWidth="3" />
      {/* wet sheen */}
      <rect y="430" width="800" height="70" fill="#6f8aa0" opacity="0.08" />
      {/* shards outside */}
      {Array.from({ length: 34 }).map((_, i) => {
        const x = 360 + ((i * 47) % 260);
        const y = 438 + ((i * 29) % 56);
        return <path key={i} d={`M${x} ${y} l${6 + (i % 5)} ${-3 - (i % 3)} l${-2} ${7}z`} fill="#dbe8ef" opacity="0.75" />;
      })}
      <Marker x={560} y={300} n="5" />
      <Marker x={640} y={470} n="6" />
    </>
  ),

  safe: () => (
    <>
      <rect width="800" height="500" fill="#3a3a36" />
      <rect x="200" y="70" width="380" height="360" fill="#1d1f22" stroke="#575b61" strokeWidth="10" />
      <rect x="225" y="95" width="330" height="310" fill="#111214" />
      <rect x="225" y="250" width="330" height="8" fill="#2a2c30" />
      {/* watch trays */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={245 + i * 105} y={200} width="90" height="44" fill="#3b2a2a" />
          <ellipse cx={290 + i * 105} cy={222} rx="22" ry="12" fill="#2a1d1d" />
        </g>
      ))}
      {/* documents */}
      <rect x="250" y="290" width="160" height="100" fill="#cfc7b4" />
      <rect x="262" y="302" width="160" height="100" fill="#ddd6c4" />
      <rect x="440" y="320" width="90" height="60" fill="#7a6a43" />
      {/* door */}
      <path d="M580 70 L700 110 L700 470 L580 430Z" fill="#4a4e54" />
      <circle cx="660" cy="270" r="22" fill="#2a2d31" stroke="#777" strokeWidth="3" />
      <rect x="632" y="320" width="52" height="40" fill="#0d1a14" />
      <text x="658" y="345" fontSize="12" textAnchor="middle" fill="#43d17a" fontFamily="monospace">OPEN</text>
      <Marker x={150} y={430} n="7" />
    </>
  ),

  glasses: () => (
    <>
      <rect width="800" height="500" fill="#262019" />
      <ellipse cx="400" cy="360" rx="330" ry="110" fill="#3b2a1c" />
      <ellipse cx="400" cy="350" rx="320" ry="100" fill="#4a3524" />
      {/* bottle */}
      <rect x="530" y="120" width="70" height="210" rx="10" fill="#5a3613" opacity="0.85" />
      <rect x="552" y="70" width="26" height="60" fill="#2b1a09" />
      <rect x="540" y="200" width="50" height="60" fill="#d8cfb8" />
      {/* glass A */}
      <path d="M220 220 L320 220 L310 340 L230 340Z" fill="#c7d1d6" opacity="0.28" stroke="#e8eef1" strokeOpacity="0.5" />
      <rect x="232" y="300" width="76" height="38" fill="#a4621a" opacity="0.55" />
      {/* glass B */}
      <path d="M380 230 L480 230 L470 350 L390 350Z" fill="#c7d1d6" opacity="0.22" stroke="#e8eef1" strokeOpacity="0.35" />
      <rect x="392" y="318" width="76" height="30" fill="#a4621a" opacity="0.5" />
      <path d="M390 260 q40 -20 80 10" stroke="#fff" strokeOpacity="0.15" strokeWidth="6" fill="none" />
      <g fontFamily="Inter, sans-serif" fontWeight="700" fontSize="18">
        <rect x="250" y="370" width="36" height="28" fill="#f1efe9" />
        <text x="268" y="391" textAnchor="middle" fill="#111">A</text>
        <rect x="412" y="380" width="36" height="28" fill="#f1efe9" />
        <text x="430" y="401" textAnchor="middle" fill="#111">B</text>
      </g>
      <Marker x={130} y={420} n="2" />
    </>
  ),

  shoeprint: () => (
    <>
      <rect width="800" height="500" fill="#5a4330" />
      {Array.from({ length: 12 }).map((_, i) => (
        <rect key={i} x="0" y={i * 44} width="800" height="42" fill={i % 2 ? "#614935" : "#563f2d"} />
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <line key={`v${i}`} x1={(i * 173) % 800} y1={i * 44} x2={(i * 173) % 800} y2={i * 44 + 42} stroke="#3e2c1e" strokeWidth="2" />
      ))}
      {/* print: sole + separate heel */}
      <g opacity="0.75" fill="#2a2119">
        <path d="M250 150 C 240 90, 330 70, 360 110 C 390 150, 380 230, 350 270 C 330 295, 290 300, 270 270 C 245 235, 255 190, 250 150Z" />
        <path d="M290 330 C 280 320, 350 315, 352 335 L 350 400 C 345 420, 290 420, 288 400Z" />
      </g>
      <g opacity="0.35" fill="#bfae95">
        {Array.from({ length: 40 }).map((_, i) => (
          <circle key={i} cx={260 + ((i * 37) % 110)} cy={110 + ((i * 53) % 290)} r={1 + (i % 3)} />
        ))}
      </g>
      {/* ruler */}
      <rect x="120" y="440" width="560" height="34" fill="#f2efe7" />
      {Array.from({ length: 29 }).map((_, i) => (
        <g key={i}>
          <line x1={130 + i * 19.5} y1="440" x2={130 + i * 19.5} y2={i % 5 === 0 ? 458 : 450} stroke="#111" strokeWidth="1.5" />
          {i % 5 === 0 && (
            <text x={130 + i * 19.5} y="470" fontSize="10" textAnchor="middle" fill="#111" fontFamily="monospace">
              {i}
            </text>
          )}
        </g>
      ))}
      <rect x="520" y="60" width="160" height="40" fill="#f2efe7" />
      <text x="600" y="86" textAnchor="middle" fontSize="15" fontWeight="700" fill="#111" fontFamily="monospace">S-03 · NSJ-0417</text>
      <Marker x={460} y={300} n="3" />
    </>
  ),

  shelf: () => (
    <>
      <rect width="800" height="500" fill="#2a2018" />
      {[120, 300].map((y) => (
        <rect key={y} x="0" y={y} width="800" height="22" fill="#1a130d" />
      ))}
      {Array.from({ length: 24 }).map((_, i) => (
        <rect key={i} x={20 + i * 32} y={20} width="26" height="100" fill={["#5a2a25", "#2f3d4a", "#4b4430", "#26302a", "#3a2d4a"][i % 5]} />
      ))}
      {/* dusty shelf top */}
      <rect x="0" y="282" width="800" height="18" fill="#6b5f50" opacity="0.6" />
      <g opacity="0.5" fill="#a89a85">
        {Array.from({ length: 160 }).map((_, i) => (
          <circle key={i} cx={(i * 31) % 800} cy={283 + ((i * 7) % 16)} r="0.9" />
        ))}
      </g>
      {/* clean rectangle */}
      <rect x="330" y="282" width="140" height="18" fill="#2a2018" />
      <rect x="326" y="278" width="148" height="26" fill="none" stroke="#f0e9d8" strokeDasharray="6 4" strokeWidth="2" />
      {/* other ornaments */}
      <rect x="120" y="220" width="60" height="64" fill="#7d6b48" />
      <path d="M600 284 L640 200 L680 284Z" fill="#4b4f55" />
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={`b${i}`} x={30 + i * 34} y={322} width="28" height="110" fill={["#2f3d4a", "#5a2a25", "#26302a"][i % 3]} />
      ))}
      <text x="400" y="340" textAnchor="middle" fontSize="16" fill="#f0e9d8" fontFamily="monospace">14 × 11 cm</text>
      <Marker x={520} y={250} n="4" />
    </>
  ),

  bureau: () => (
    <>
      <rect width="800" height="500" fill="#30302c" />
      <rect x="160" y="90" width="480" height="380" fill="#4a3020" />
      <rect x="180" y="250" width="440" height="90" fill="#3d2718" stroke="#2a1a0f" strokeWidth="3" />
      <rect x="180" y="360" width="440" height="90" fill="#3d2718" stroke="#2a1a0f" strokeWidth="3" />
      {/* pulled drawer */}
      <path d="M150 150 L650 150 L620 240 L180 240Z" fill="#5a3a25" />
      <path d="M190 160 L610 160 L590 228 L210 228Z" fill="#26180e" />
      <g transform="rotate(-6 380 195)">
        <rect x="320" y="170" width="140" height="56" fill="#d9cfb6" />
        <path d="M320 170 L390 205 L460 170" fill="none" stroke="#a89c80" strokeWidth="2" />
        <text x="390" y="218" textAnchor="middle" fontSize="14" fill="#2a2a2a" fontFamily="'Segoe Script', cursive">Kontanter</text>
      </g>
      <circle cx="400" cy="295" r="8" fill="#b8a36b" />
      <circle cx="400" cy="405" r="8" fill="#b8a36b" />
      <Marker x={680} y={200} n="9" />
    </>
  ),

  "anpr-north": () => (
    <>
      <rect width="800" height="500" fill="#151515" />
      <path d="M0 500 L330 180 L470 180 L800 500Z" fill="#2a2a2a" />
      <line x1="400" y1="190" x2="400" y2="500" stroke="#bbb" strokeWidth="4" strokeDasharray="30 30" />
      {Array.from({ length: 50 }).map((_, i) => (
        <line key={i} x1={(i * 71) % 800} y1={(i * 41) % 500} x2={((i * 71) % 800) - 4} y2={((i * 41) % 500) + 18} stroke="#ddd" strokeOpacity="0.15" />
      ))}
      {/* car rear */}
      <path d="M250 260 Q260 210 330 205 L470 205 Q540 210 550 260 L560 360 L240 360Z" fill="#4a4a4a" />
      <rect x="260" y="280" width="280" height="22" fill="#d33" opacity="0.8" />
      <rect x="250" y="360" width="300" height="24" fill="#262626" />
      <rect x="340" y="318" width="120" height="30" fill="#f0f0f0" />
      <text x="400" y="340" textAnchor="middle" fontSize="20" fontWeight="700" fill="#111" fontFamily="monospace">CX 41 872</text>
      <rect x="330" y="310" width="140" height="46" fill="none" stroke="#3f3" strokeWidth="2" />
      <text x="20" y="30" fontSize="16" fill="#eee" fontFamily="monospace">STV-07  STRANDVEJEN/TUBORG HAVNEVEJ  N</text>
      <text x="20" y="52" fontSize="16" fill="#eee" fontFamily="monospace">2026-11-06 22:21:48  CONF 0.97</text>
    </>
  ),

  "anpr-south": () => (
    <>
      <rect width="800" height="500" fill="#141414" />
      <path d="M0 500 L330 180 L470 180 L800 500Z" fill="#282828" />
      {Array.from({ length: 50 }).map((_, i) => (
        <line key={i} x1={(i * 67) % 800} y1={(i * 43) % 500} x2={((i * 67) % 800) - 4} y2={((i * 43) % 500) + 18} stroke="#ddd" strokeOpacity="0.15" />
      ))}
      {/* car front with headlights glare */}
      <path d="M260 250 Q280 200 340 195 L460 195 Q520 200 540 250 L555 360 L245 360Z" fill="#454545" />
      <path d="M300 205 L500 205 L520 250 L280 250Z" fill="#1b1b1b" />
      <circle cx="290" cy="300" r="40" fill="#fff" opacity="0.65" />
      <circle cx="510" cy="300" r="40" fill="#fff" opacity="0.65" />
      <circle cx="290" cy="300" r="90" fill="#fff" opacity="0.08" />
      <circle cx="510" cy="300" r="90" fill="#fff" opacity="0.08" />
      <rect x="340" y="320" width="120" height="30" fill="#e8e8e8" />
      <text x="400" y="342" textAnchor="middle" fontSize="20" fontWeight="700" fill="#111" fontFamily="monospace">CX 41 872</text>
      <rect x="330" y="312" width="140" height="46" fill="none" stroke="#3f3" strokeWidth="2" />
      <text x="20" y="30" fontSize="16" fill="#eee" fontFamily="monospace">STV-07  STRANDVEJEN/TUBORG HAVNEVEJ  S</text>
      <text x="20" y="52" fontSize="16" fill="#eee" fontFamily="monospace">2026-11-06 23:04:13  CONF 0.94</text>
    </>
  ),

  "gala-2148": () => (
    <>
      <rect width="800" height="500" fill="#20160e" />
      <radialGradient id="chand" cx="50%" cy="0%" r="70%">
        <stop offset="0" stopColor="#f6d28d" stopOpacity="0.45" />
        <stop offset="1" stopColor="#f6d28d" stopOpacity="0" />
      </radialGradient>
      <rect width="800" height="500" fill="url(#chand)" />
      {[200, 400, 600].map((x) => (
        <g key={x}>
          <circle cx={x} cy="40" r="26" fill="#f8e2b0" opacity="0.7" />
          <circle cx={x} cy="40" r="60" fill="#f8e2b0" opacity="0.1" />
        </g>
      ))}
      {/* stage */}
      <rect x="40" y="200" width="300" height="120" fill="#3b1b1b" />
      <rect x="40" y="190" width="300" height="12" fill="#5a2a2a" />
      {/* Camilla on stage */}
      <Figure x={150} y={200} s={1} dress="#7a1218" hair="#c9a46a" />
      <Figure x={250} y={205} s={0.95} dress="#111" hair="#3a2a1a" />
      {/* tables */}
      {[[480, 360], [680, 380], [560, 450]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="90" ry="24" fill="#e9e2d2" opacity="0.85" />
      ))}
      <Figure x={460} y={300} s={1.25} dress="#0c0c0e" hair="#6a6a6a" />
      <rect x="500" y="270" width="26" height="34" fill="#f2efe7" transform="rotate(10 513 287)" />
      <text x="513" y="294" textAnchor="middle" fontSize="16" fontWeight="800" fill="#111" transform="rotate(10 513 287)">3</text>
      <Figure x={680} y={320} s={1.1} dress="#1c1c22" hair="#2a1d12" />
      <Figure x={590} y={400} s={1.2} dress="#2a1a2e" hair="#8a6a3a" />
    </>
  ),

  "gala-2321": () => (
    <>
      <rect width="800" height="500" fill="#e8e4dc" />
      {/* backdrop logo pattern */}
      {Array.from({ length: 6 }).map((_, r) =>
        Array.from({ length: 5 }).map((_, c) => (
          <text key={`${r}${c}`} x={c * 180 + (r % 2) * 90} y={r * 90 + 50} fontSize="15" fontWeight="700" fill="#7d1a20" opacity="0.35" fontFamily="Inter, sans-serif" letterSpacing="1">
            HAVNENS BØRNEFOND
          </text>
        )),
      )}
      <rect y="440" width="800" height="60" fill="#4a1b1d" />
      <Figure x={180} y={150} s={1.6} dress="#7a1218" hair="#c9a46a" />
      <Figure x={330} y={160} s={1.55} dress="#202020" hair="#3a2a1a" />
      <Figure x={460} y={150} s={1.6} dress="#2c2c3a" hair="#5a4a3a" />
      <Figure x={610} y={145} s={1.65} dress="#0c0c0e" hair="#6a6a6a" wet />
      {/* flash hotspot */}
      <radialGradient id="flash" cx="50%" cy="40%" r="50%">
        <stop offset="0" stopColor="#fff" stopOpacity="0.25" />
        <stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <rect width="800" height="500" fill="url(#flash)" />
    </>
  ),
};

/** Stylised standing figure used in event photography. */
function Figure({ x, y, s, dress, hair, wet }: { x: number; y: number; s: number; dress: string; hair: string; wet?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-34 60 Q-30 30 0 26 Q30 30 34 60 L40 190 L-40 190Z" fill={dress} />
      {wet && (
        <>
          <path d="M-34 60 Q-30 30 0 26 Q30 30 34 60 L30 72 Q0 62 -30 72Z" fill="#000" opacity="0.45" />
          <rect x="-40" y="160" width="80" height="30" fill="#000" opacity="0.4" />
          {Array.from({ length: 6 }).map((_, i) => (
            <circle key={i} cx={-30 + i * 12} cy={196} r="1.6" fill="#cfe3ff" opacity="0.9" />
          ))}
        </>
      )}
      <rect x="-6" y="16" width="12" height="14" fill="#c9a58a" />
      <ellipse cx="0" cy="0" rx="17" ry="21" fill="#d8b497" />
      <path d="M-18 -2 Q-18 -26 0 -26 Q18 -26 18 -2 Q10 -14 -18 -2Z" fill={hair} />
      <rect x="-30" y="190" width="24" height="8" fill="#0a0a0a" />
      <rect x="6" y="190" width="24" height="8" fill="#0a0a0a" />
    </g>
  );
}
