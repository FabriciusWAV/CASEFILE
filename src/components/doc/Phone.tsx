"use client";

import { useContext, useState } from "react";
import { Activity, ChevronLeft, Image as ImageIcon, Info, MessageCircle, Phone as PhoneIcon, PhoneIncoming, PhoneMissed, PhoneOutgoing, Play, StickyNote } from "lucide-react";
import type { DocBlock, PhoneApps, PhoneMedia, PhoneThread, SceneId } from "@/types/case";
import { Scene } from "@/components/visuals/Scene";
import { CaseUIContext } from "@/components/case/CaseContext";
import { useCase } from "@/lib/game/store";
import { scenePhoto, videoSrc } from "@/lib/media";
import { cx } from "@/components/ui/primitives";

type PhoneBlock = Extract<DocBlock, { type: "phone" }>;
type App = "home" | "messages" | "photos" | "calls" | "health" | "notes";

/** Reports a find (a flag) to the game when the player opens something in a phone. Outside a case it does nothing. */
function useFinder() {
  const ui = useContext(CaseUIContext);
  const game = useCase(ui?.caseId ?? "");
  return (flag: string | undefined, text: string) => {
    if (!flag || !ui || game.flags.has(flag)) return false;
    game.find(flag, text);
    return true;
  };
}

/** A clip with a poster. Falls back to the poster when the file is missing. */
export function VideoClip({ video, poster, stamp, autoPlay }: { video?: string; poster: SceneId; stamp?: string; autoPlay?: boolean }) {
  const src = video ? videoSrc(video) : null;
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative bg-black">
      {src && !failed ? (
        // eslint-disable-next-line jsx-a11y/media-has-caption -- the transcript is shown under the clip
        <video
          src={`${src}#t=0.1`}
          poster={scenePhoto(poster) ?? undefined}
          controls
          playsInline
          autoPlay={autoPlay}
          preload="metadata"
          onError={() => setFailed(true)}
          className="block aspect-video w-full bg-black object-contain" data-testid="video-player" />
      ) : (
        <div className="relative">
          <Scene id={poster} />
          <div className="absolute inset-0 grid place-items-center bg-black/30">
            <span className="flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-xs text-white/80">
              <Play size={13} /> Videoen kan ikke afspilles her – se stillbilledet
            </span>
          </div>
        </div>
      )}
      {stamp && <div className="pointer-events-none absolute top-2 left-2 rounded-[2px] bg-black/70 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-amber-cf">{stamp}</div>}
    </div>
  );
}

export function Transcript({ lines }: { lines: string[] }) {
  return (
    <div className="border-t border-ink-700 bg-ink-900 px-3 py-2.5">
      <div className="mb-1 text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">Lydspor (udskrift)</div>
      <ul className="space-y-0.5 font-mono text-[12px] leading-relaxed text-ink-200">
        {lines.map((l, i) => (
          <li key={i}>{l}</li>
        ))}
      </ul>
    </div>
  );
}

const APPS: { id: Exclude<App, "home">; label: string; icon: typeof MessageCircle; color: string }[] = [
  { id: "messages", label: "Beskeder", icon: MessageCircle, color: "bg-[#2fbf57]" },
  { id: "photos", label: "Fotos", icon: ImageIcon, color: "bg-gradient-to-br from-[#f7b733] to-[#fc4a1a]" },
  { id: "calls", label: "Opkald", icon: PhoneIcon, color: "bg-[#34c759]" },
  { id: "health", label: "Sundhed", icon: Activity, color: "bg-[#ff2d55]" },
  { id: "notes", label: "Noter", icon: StickyNote, color: "bg-[#ffcc00]" },
];

export function PhoneView({ block }: { block: PhoneBlock }) {
  const [app, setApp] = useState<App>("home");
  const [thread, setThread] = useState<PhoneThread | null>(null);
  const [media, setMedia] = useState<PhoneMedia | null>(null);
  const [info, setInfo] = useState(false);
  /** Threads/media opened during this visit – unopened ones get a dot, like unread messages. */
  const [opened, setOpened] = useState<Set<string>>(() => new Set());
  const [toast, setToast] = useState<string | null>(null);
  const finder = useFinder();
  const find = (flag: string | undefined, text: string) => {
    if (finder(flag, text)) {
      setToast("Fund gemt i sagen");
      window.setTimeout(() => setToast(null), 3200);
    }
  };
  const markOpened = (id: string) => setOpened((o) => (o.has(id) ? o : new Set(o).add(id)));
  const apps = block.apps;
  const has = (id: keyof PhoneApps) => Boolean(apps[id] && (!Array.isArray(apps[id]) || (apps[id] as unknown[]).length));

  const back = () => {
    if (media) return setMedia(null);
    if (thread) return setThread(null);
    setApp("home");
  };
  const title = media ? media.time : thread ? thread.contact : app === "home" ? block.owner : APPS.find((a) => a.id === app)?.label;

  const openThread = (t: PhoneThread) => {
    setThread(t);
    markOpened(`t:${t.id}`);
    find(t.flag, `Fund på ${block.owner}s telefon: beskeder med ${t.contact}`);
  };
  const openMedia = (m: PhoneMedia) => {
    setMedia(m);
    setInfo(false);
    markOpened(`m:${m.id}`);
    find(m.flag, `Fund på ${block.owner}s telefon: ${m.kind === "video" ? "video" : "foto"} ${m.time}`);
  };
  const openApp = (id: Exclude<App, "home">) => {
    setApp(id);
    if (id === "health") find(apps.health?.flag, `Fund på ${block.owner}s telefon: aktivitetsdata`);
  };

  return (
    <div className="mx-auto w-full max-w-[380px]" data-testid="phone">
      {block.note && <p className="mb-2 text-center text-xs leading-relaxed text-ink-300">{block.note}</p>}
      <p className="mb-3 text-center text-[11.5px] leading-relaxed text-ink-400">
        Gennemsøg telefonen: tryk på en app, og åbn beskeder og billeder. Vigtige fund bliver gemt i sagen af sig selv.
      </p>
      <div className="relative overflow-hidden rounded-[34px] border-[7px] border-ink-700 bg-black shadow-2xl">
        {toast && (
          <div role="status" className="pointer-events-none absolute inset-x-0 top-14 z-10 flex animate-fade-in justify-center px-4" data-testid="phone-find-toast">
            <span className="rounded-full border border-ok/40 bg-ink-900/95 px-3 py-1.5 text-[12px] font-medium text-ok shadow-lg">✓ {toast}</span>
          </div>
        )}
        <div className="flex items-center justify-between bg-[#0b0b0c] px-5 pt-2 pb-1 font-mono text-[10px] text-white/50">
          <span>{block.device}</span>
          <span className="h-4 w-20 rounded-full bg-black" />
          <span>Flytilstand</span>
        </div>
        <div className="flex h-11 items-center gap-2 border-b border-white/10 bg-[#121214] px-3">
          {app !== "home" ? (
            <button onClick={back} className="focus-ring -ml-1 flex h-10 items-center rounded pr-2 text-[13px] text-[#4b8dff]" aria-label="Tilbage">
              <ChevronLeft size={18} /> Tilbage
            </button>
          ) : (
            <span className="w-16" />
          )}
          <span className="flex-1 truncate text-center text-[13.5px] font-semibold text-white">{title}</span>
          {media?.meta ? (
            <button onClick={() => setInfo((v) => !v)} className="focus-ring grid h-10 w-10 place-items-center rounded text-[#4b8dff]" aria-label="Filinfo" aria-pressed={info}>
              <Info size={17} />
            </button>
          ) : (
            <span className="w-16" />
          )}
        </div>

        <div className="h-[520px] overflow-y-auto bg-[#0b0b0c]" tabIndex={0} aria-label={`${block.owner}s telefon`}>
          {app === "home" && (
            <div className="grid grid-cols-3 gap-x-3 gap-y-5 p-6">
              {APPS.filter((a) => has(a.id)).map((a) => (
                <button key={a.id} onClick={() => openApp(a.id)} className="focus-ring flex flex-col items-center gap-1.5 rounded-lg" data-testid={`app-${a.id}`}>
                  <span className={cx("grid h-14 w-14 place-items-center rounded-[14px] text-white shadow-lg", a.color)}>
                    <a.icon size={26} />
                  </span>
                  <span className="text-[11.5px] text-white/85">{a.label}</span>
                </button>
              ))}
            </div>
          )}

          {app === "messages" && !thread && (
            <ul className="divide-y divide-white/10">
              {apps.messages!.map((t) => {
                const last = t.messages[t.messages.length - 1];
                return (
                  <li key={t.id}>
                    <button onClick={() => openThread(t)} className="focus-ring flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/5">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#3a3a3c] text-sm font-semibold text-white">{t.contact.replace(/[^\p{L}]/gu, "").charAt(0)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="flex justify-between gap-2">
                          <span className="flex min-w-0 items-center gap-1.5">
                            {!opened.has(`t:${t.id}`) && <span className="h-2 w-2 shrink-0 rounded-full bg-[#4b8dff]" aria-label="Ikke åbnet" />}
                            <span className="truncate text-[14px] font-semibold text-white">{t.contact}</span>
                          </span>
                          <span className="shrink-0 text-[11px] text-white/40">{last?.time ?? ""}</span>
                        </span>
                        <span className="block truncate text-[12.5px] text-white/50">{t.deletedNote ? "Ingen beskeder" : last?.text}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {app === "messages" && thread && (
            <div className="space-y-2.5 px-3 py-4">
              {thread.deletedNote && <p className="rounded-lg border border-white/10 bg-white/5 p-3 text-center text-[12.5px] leading-relaxed text-white/60">{thread.deletedNote}</p>}
              {thread.messages.map((m, i) => (
                <div key={i} className={cx("flex flex-col", m.dir === "out" ? "items-end" : "items-start")}>
                  <div className="mb-0.5 px-1 text-[10px] text-white/35">
                    {m.from ? `${m.from} · ` : ""}
                    {m.time}
                  </div>
                  <div className={cx("max-w-[85%] rounded-2xl px-3.5 py-2 text-[13.5px] leading-snug", m.dir === "out" ? "rounded-br-md bg-[#2f6fdf] text-white" : "rounded-bl-md bg-[#2a2a2c] text-white/90")}>{m.text}</div>
                  {m.status && <div className="mt-0.5 px-1 text-[10px] text-white/35">{m.status}</div>}
                </div>
              ))}
            </div>
          )}

          {app === "photos" && !media && (
            <>
            <p className="px-3 pt-2 pb-1.5 text-[11px] text-white/45">Tryk på et billede for at se det stort. Set billeder bliver mørkere.</p>
            <div className="grid grid-cols-3 gap-0.5 p-0.5">
              {apps.photos!.map((m) => (
                <button key={m.id} onClick={() => openMedia(m)} className="focus-ring relative aspect-square overflow-hidden bg-[#1c1c1e]" aria-label={`${m.kind === "video" ? "Video" : "Foto"} ${m.time}${opened.has(`m:${m.id}`) ? " (set)" : ""}`} data-testid={`media-${m.id}`}>
                  <Scene id={m.scene} sizes="128px" className="h-full w-full object-cover" />
                  {m.kind === "video" && (
                    <span className="absolute right-1 bottom-1 flex items-center gap-0.5 rounded bg-black/60 px-1 text-[10px] text-white">
                      <Play size={9} fill="currentColor" /> Video
                    </span>
                  )}
                  {opened.has(`m:${m.id}`) && (
                    <span className="absolute inset-0 bg-black/35" aria-hidden />
                  )}
                </button>
              ))}
            </div>
            </>
          )}

          {app === "photos" && media && (
            <div>
              {media.kind === "video" ? <VideoClip video={media.video} poster={media.scene} /> : <Scene id={media.scene} />}
              <p className="px-3 py-2.5 text-[13px] leading-relaxed text-white/80">{media.caption}</p>
              {info && media.meta && (
                <dl className="mx-3 mb-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 rounded-lg bg-white/5 p-3 text-[12px]" data-testid="media-info">
                  {media.meta.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-white/45">{k}</dt>
                      <dd className="text-white/90">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {!info && media.meta && (
                <button onClick={() => setInfo(true)} className="focus-ring mx-3 mb-3 flex min-h-9 items-center gap-1.5 rounded-lg bg-white/5 px-3 text-[12px] text-[#4b8dff]">
                  <Info size={14} /> Vis detaljer om filen
                </button>
              )}
              {media.transcript && <Transcript lines={media.transcript} />}
            </div>
          )}

          {app === "calls" && (
            <ul className="divide-y divide-white/10">
              {apps.calls!.map((c, i) => {
                const Icon = c.dir === "missed" ? PhoneMissed : c.dir === "out" ? PhoneOutgoing : PhoneIncoming;
                return (
                  <li key={i} className="flex items-center gap-3 px-4 py-2.5">
                    <Icon size={15} className={c.dir === "missed" ? "text-[#ff453a]" : "text-white/50"} />
                    <span className="min-w-0 flex-1">
                      <span className={cx("block truncate text-[14px]", c.dir === "missed" ? "text-[#ff453a]" : "text-white")}>{c.contact}</span>
                      <span className="text-[11.5px] text-white/45">{c.dir === "missed" ? "Ubesvaret" : c.dir === "out" ? "Udgående" : "Indgående"} · {c.duration}</span>
                    </span>
                    <span className="text-[11.5px] text-white/45">{c.time}</span>
                  </li>
                );
              })}
            </ul>
          )}

          {app === "health" && apps.health && <HealthApp health={apps.health} />}

          {app === "notes" && (
            <div className="space-y-3 p-3">
              {apps.notes!.map((n, i) => (
                <div key={i} className="rounded-lg bg-[#1c1c1e] p-3">
                  <div className="text-[14px] font-semibold text-white">{n.title}</div>
                  <div className="mb-1.5 text-[11px] text-white/40">{n.time}</div>
                  <p className="text-[13px] leading-relaxed whitespace-pre-line text-white/80">{n.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function HealthApp({ health }: { health: NonNullable<PhoneApps["health"]> }) {
  const max = Math.max(1, ...health.points.map((p) => p.v));
  return (
    <div className="p-4" data-testid="health-app">
      <div className="text-[15px] font-semibold text-white">{health.title}</div>
      <div className="mt-3 flex h-40 items-end gap-1 border-b border-white/15" role="img" aria-label={`${health.title}: ${health.points.map((p) => `${p.t} ${p.v} ${health.unit}`).join(", ")}`}>
        {health.points.map((p) => (
          <div key={p.t} className="flex flex-1 flex-col items-center justify-end">
            <div className="w-full rounded-t-[3px] bg-[#ff2d55]" style={{ height: `${(p.v / max) * 100}%`, minHeight: p.v ? 2 : 0 }} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-1">
        {health.points.map((p, i) => (
          <div key={p.t} className="flex-1 text-center font-mono text-[9px] text-white/45">
            {i % 2 === 0 ? p.t : ""}
          </div>
        ))}
      </div>
      <dl className="mt-4 space-y-1.5 text-[13px]">
        {health.summary.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 border-b border-white/5 pb-1.5">
            <dt className="text-white/55">{k}</dt>
            <dd className="text-right text-white">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
