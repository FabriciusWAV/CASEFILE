"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft, Building2, Check, Cctv, Clock, FileText, Info, LayoutGrid, Link2, MapPin, Navigation, Plus, Trash2, Users, X,
} from "lucide-react";
import type { CaseData } from "@/types/case";
import type { CaseLocation, LngLat, MarkerKind } from "@/types/geo";
import type { LocationNoteData, MarkerData } from "@/lib/collab/types";
import type { RealPlace } from "@/lib/geo/services";
import { reverseGeocode } from "@/lib/geo/services";
import { useRoom } from "@/lib/collab/RoomProvider";
import { visibleTimeline } from "@/lib/game/progression";
import { formatEventTime } from "@/lib/format";
import { Scene } from "@/components/visuals/Scene";
import { locationPhoto, photoSrcSet } from "@/lib/media";
import { Portrait } from "@/components/visuals/Portrait";
import { Badge, Button, cx } from "@/components/ui/primitives";
import { MARKER_COLORS } from "./markerStyle";
import { Comments } from "@/components/collab/Chat";

export interface DetailActions {
  onBack: () => void;
  onRouteFrom: () => void;
  onRouteTo: () => void;
  onAddToBoard: () => void;
  onOpenItem: (id: string) => void;
  onBoard: boolean;
}

function Header({ kind, title, badge, onBack }: { kind: MarkerKind; title: string; badge: React.ReactNode; onBack: () => void }) {
  return (
    <div className="border-b border-ink-700 p-4">
      <button onClick={onBack} className="focus-ring -mt-1 -ml-1 mb-2 flex min-h-9 items-center gap-1 rounded px-1 text-xs text-ink-300 hover:text-ink-100">
        <ArrowLeft size={14} /> Tilbage
      </button>
      <div className="flex items-start gap-2.5">
        <span className="mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2" style={{ background: MARKER_COLORS[kind].fill, borderColor: MARKER_COLORS[kind].ring }} />
        <div className="min-w-0">
          <h2 className="text-base leading-snug font-semibold text-ink-50">{title}</h2>
          <div className="mt-1 flex flex-wrap gap-1.5">{badge}</div>
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="border-b border-ink-800 px-4 py-3">
      <h3 className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">
        {icon} {title}
      </h3>
      {children}
    </section>
  );
}

function ActionRow({ a }: { a: DetailActions }) {
  return (
    <div className="grid grid-cols-3 gap-1.5 border-b border-ink-800 px-4 py-3">
      <Button className="min-h-10 px-2 py-1.5 text-xs" onClick={a.onRouteFrom}>
        <Navigation size={13} /> Rute herfra
      </Button>
      <Button className="min-h-10 px-2 py-1.5 text-xs" onClick={a.onRouteTo}>
        <MapPin size={13} /> Rute hertil
      </Button>
      <Button className="min-h-10 px-2 py-1.5 text-xs" onClick={a.onAddToBoard} disabled={a.onBoard} title="Læg stedet på efterforskningstavlen">
        {a.onBoard ? <Check size={13} /> : <LayoutGrid size={13} />} {a.onBoard ? "På tavlen" : "Til tavle"}
      </Button>
    </div>
  );
}

function useNearestStreet(p: LngLat) {
  const [street, setStreet] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let alive = true;
    setStreet(undefined);
    reverseGeocode(p)
      .then((s) => alive && setStreet(s))
      .catch(() => alive && setStreet(null));
    return () => {
      alive = false;
    };
  }, [p]);
  return street;
}

/* ================================================================ */
/* Fictional case location                                           */
/* ================================================================ */

export function CaseLocationDetails({ loc, data, flags, discovered, a }: { loc: CaseLocation; data: CaseData; flags: ReadonlySet<string>; discovered: string[]; a: DetailActions }) {
  const room = useRoom();
  const street = useNearestStreet(loc.position);
  const photo = locationPhoto(loc.id);
  const items = loc.items.filter((id) => discovered.includes(id)).map((id) => data.items.find((i) => i.id === id)!);
  const events = visibleTimeline(data, flags).filter((e) => loc.events.includes(e.id));
  const suspects = data.suspects.filter((s) => loc.suspects.includes(s.id));
  const notes = room.list<LocationNoteData>("locationNote").filter((n) => n.data.locationId === loc.id);
  const myNoteId = `${loc.id}:${room.me.id}`;
  const mine = notes.find((n) => n.id === myNoteId)?.data.text ?? "";
  const [draft, setDraft] = useState(mine);
  useEffect(() => setDraft(mine), [mine, loc.id]);

  return (
    <div data-testid="location-details">
      <Header
        kind={loc.kind}
        title={loc.name}
        onBack={a.onBack}
        badge={
          <>
            <Badge tone="red">Sagssted</Badge>
            <Badge tone="outline">{MARKER_COLORS[loc.kind].label}</Badge>
          </>
        }
      />
      {(photo || loc.illustration) && (
        <div className="border-b border-ink-800 p-4">
          {photo ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[3px] bg-ink-900">
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, pre-sized webp */}
              <img src={photo} srcSet={photoSrcSet(photo, 512, 1024)} sizes="400px" alt={loc.name} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" data-testid="location-photo" />
            </div>
          ) : (
            loc.illustration && <Scene id={loc.illustration} className="aspect-[16/9] w-full rounded-[3px]" sizes="400px" />
          )}
          <p className="mt-1.5 text-[11px] text-ink-400">Illustration til sagen – ikke et foto af det virkelige sted.</p>
        </div>
      )}
      <Section title="Adresse" icon={<Building2 size={12} />}>
        <dl className="space-y-1.5 text-[13px]">
          <div>
            <dt className="text-[11px] text-ink-400">Sagsadresse</dt>
            <dd className="text-ink-100">{loc.caseAddress}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-400">Virkeligt område</dt>
            <dd className="text-ink-200">{loc.realArea}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-400">Nærmeste vej ifølge OpenStreetMap</dt>
            <dd className="text-ink-300">{street === undefined ? "Henter …" : street ?? "Ikke tilgængelig"}</dd>
          </div>
        </dl>
        <p className="mt-2 flex gap-1.5 rounded-[3px] border border-ink-700 bg-ink-850 p-2 text-[11px] leading-snug text-ink-400">
          <Info size={13} className="mt-px shrink-0" />
          {loc.accuracy === "offentligt sted"
            ? "Markøren står på et offentligt sted (vej/kryds). Kameraer, master og registreringer i sagen er fiktive."
            : loc.accuracy === "kulisse"
              ? "Fiktiv sag. Stedet står, hvor der virkelig ligger et sted af samme slags, men navnet er opdigtet. Det virkelige sted bruges kun som kulisse og har ingen forbindelse til de skildrede hændelser."
              : "Fiktiv adresse i et virkeligt boligområde. Markøren udpeger ikke en virkelig bygning, beboer eller virksomhed."}
        </p>
      </Section>
      <Section title="I sagen" icon={<FileText size={12} />}>
        <p className="text-[13px] leading-relaxed text-ink-200">{loc.description}</p>
      </Section>
      <ActionRow a={a} />
      {suspects.length > 0 && (
        <Section title="Forbundne personer" icon={<Users size={12} />}>
          <div className="flex flex-wrap gap-2">
            {suspects.map((s) => (
              <Link key={s.id} href={`/case/${data.meta.id}/suspects/${s.id}`} className="focus-ring flex items-center gap-2 rounded-[4px] border border-ink-700 bg-ink-850 py-1 pr-2.5 pl-1 text-xs text-ink-100 hover:border-ink-500">
                <span className="w-7 overflow-hidden rounded-[2px]">
                  <Portrait id={s.portrait} />
                </span>
                {s.name}
              </Link>
            ))}
          </div>
        </Section>
      )}
      <Section title="Beviser og dokumenter" icon={<FileText size={12} />}>
        {items.length === 0 ? (
          <p className="text-xs text-ink-400">Intet fundet materiale knyttet til stedet endnu.</p>
        ) : (
          <ul className="space-y-1">
            {items.map((i) => (
              <li key={i.id}>
                <button onClick={() => a.onOpenItem(i.id)} className="focus-ring flex w-full items-center gap-2 rounded px-1.5 py-1 text-left text-[13px] text-ink-200 hover:bg-ink-800">
                  <span className="w-10 shrink-0 font-mono text-[10px] text-signal-400">{i.code}</span>
                  <span className="flex-1">{i.title}</span>
                  {loc.surveillance?.includes(i.id) && (
                    <span title="Overvågningsmateriale">
                      <Cctv size={13} className="text-amber-cf" />
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
        {(loc.surveillance ?? []).some((id) => discovered.includes(id)) && (
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-ink-400">
            <Cctv size={12} className="text-amber-cf" /> = overvågningsmateriale (kamera, log eller teledata)
          </p>
        )}
      </Section>
      <Section title="Tidspunkter" icon={<Clock size={12} />}>
        {events.length === 0 ? (
          <p className="text-xs text-ink-400">Ingen kendte hændelser endnu.</p>
        ) : (
          <ol className="space-y-1.5">
            {events.map((e) => (
              <li key={e.id} className="flex gap-2.5 text-[13px]">
                <span className="w-11 shrink-0 font-mono text-[11px] text-ink-400 tabular">{formatEventTime(e.at)}</span>
                <span className="flex-1 text-ink-200">
                  {e.title}
                  {e.kind === "claim" && <span className="ml-1.5 text-[10px] text-amber-cf uppercase">forklaring</span>}
                </span>
              </li>
            ))}
          </ol>
        )}
      </Section>
      <Section title="Holdets noter" icon={<Users size={12} />}>
        {notes.filter((n) => n.id !== myNoteId && n.data.text.trim()).map((n) => (
          <p key={n.id} className="mb-2 rounded-[3px] bg-ink-850 p-2 text-[12.5px] text-ink-200">
            <span className="mb-0.5 block text-[10px] text-ink-400">{n.authorName}</span>
            {n.data.text}
          </p>
        ))}
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => draft !== mine && room.upsert<LocationNoteData>("locationNote", myNoteId, { locationId: loc.id, text: draft })}
          rows={3}
          placeholder="Din note om stedet (deles med holdet) …"
          aria-label="Din note om stedet"
          className="focus-ring w-full resize-y rounded-[4px] border border-ink-700 bg-ink-850 p-2 text-[13px] text-ink-100 placeholder:text-ink-400"
        />
      </Section>
      {room.shared && (
        <div className="border-t border-ink-800 px-4 py-3">
          <Comments target={{ kind: "location", id: loc.id, label: loc.name }} />
        </div>
      )}
    </div>
  );
}

/* ================================================================ */
/* Investigator marker (real OSM place or free pin)                  */
/* ================================================================ */

const PLAYER_KINDS: MarkerKind[] = ["important", "witness", "suspect", "evidence", "poi"];

export function MarkerDetails({ id, data, discovered, a }: { id: string; data: CaseData; discovered: string[]; a: DetailActions & { onDeleted: () => void } }) {
  const room = useRoom();
  const rec = room.list<MarkerData>("marker").find((m) => m.id === id);
  const [note, setNote] = useState(rec?.data.note ?? "");
  const [name, setName] = useState(rec?.data.name ?? "");
  const [linking, setLinking] = useState(false);
  useEffect(() => {
    setNote(rec?.data.note ?? "");
    setName(rec?.data.name ?? "");
  }, [rec?.data.note, rec?.data.name]);
  if (!rec) return null;
  const m = rec.data;
  const save = (patch: Partial<MarkerData>) => room.upsert<MarkerData>("marker", id, { ...m, ...patch });
  const linkOptions = [
    ...data.suspects.map((s) => ({ id: `suspect:${s.id}`, label: s.name })),
    ...data.items.filter((i) => discovered.includes(i.id)).map((i) => ({ id: `item:${i.id}`, label: `${i.code} ${i.title}` })),
  ].filter((o) => !m.links.includes(o.id));
  const labelFor = (l: string) => {
    const [t, ref] = l.split(":");
    return t === "suspect" ? data.suspects.find((s) => s.id === ref)?.name ?? l : (() => {
      const i = data.items.find((x) => x.id === ref);
      return i ? `${i.code} ${i.title}` : l;
    })();
  };

  return (
    <div data-testid="marker-details">
      <Header
        kind={m.kind}
        title={m.name}
        onBack={a.onBack}
        badge={
          <>
            {m.origin === "osm" ? <Badge tone="neutral">Virkeligt sted · OpenStreetMap</Badge> : <Badge tone="neutral">Kortnål</Badge>}
            <Badge tone="outline">Tilføjet af {rec.author === room.me.id ? "dig" : rec.authorName}</Badge>
          </>
        }
      />
      {m.origin === "osm" && (
        <div className="border-b border-ink-800 px-4 py-3">
          <p className="flex gap-1.5 rounded-[3px] border border-sky-900/60 bg-sky-950/30 p-2 text-[11.5px] leading-snug text-sky-200/90">
            <Info size={13} className="mt-px shrink-0" />
            Dette er et virkeligt sted fra OpenStreetMap. Det indgår ikke i sagens fiktive materiale og har ingen forbindelse til forbrydelsen. Din markering er kun en note i efterforskningen.
          </p>
        </div>
      )}
      <Section title="Sted" icon={<Building2 size={12} />}>
        {m.origin === "pin" ? (
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => name.trim() && name !== m.name && save({ name: name.trim().slice(0, 80) })}
            aria-label="Navn på kortnål"
            className="focus-ring mb-2 w-full rounded-[4px] border border-ink-700 bg-ink-850 px-2 py-1.5 text-[13px] text-ink-100"
          />
        ) : null}
        <dl className="space-y-1.5 text-[13px]">
          {m.address && (
            <div>
              <dt className="text-[11px] text-ink-400">Adresse (OpenStreetMap)</dt>
              <dd className="text-ink-100">{m.address}</dd>
            </div>
          )}
          {m.category && (
            <div>
              <dt className="text-[11px] text-ink-400">Type</dt>
              <dd className="text-ink-200">{m.category}</dd>
            </div>
          )}
          <div>
            <dt className="text-[11px] text-ink-400">Koordinater</dt>
            <dd className="font-mono text-[12px] text-ink-300">
              {m.position[1].toFixed(5)}, {m.position[0].toFixed(5)}
            </dd>
          </div>
        </dl>
      </Section>
      <Section title="Markering" icon={<MapPin size={12} />}>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Markørtype">
          {PLAYER_KINDS.map((k) => (
            <button
              key={k}
              role="radio"
              aria-checked={m.kind === k}
              onClick={() => save({ kind: k })}
              className={cx("focus-ring flex items-center gap-1.5 rounded-[4px] border px-2 py-1 text-[11px] pointer-coarse:min-h-9", m.kind === k ? "border-ink-300 bg-ink-750 text-ink-50" : "border-ink-700 text-ink-300 hover:border-ink-500")}
            >
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: MARKER_COLORS[k].fill }} />
              {MARKER_COLORS[k].label}
            </button>
          ))}
        </div>
      </Section>
      <ActionRow a={a} />
      <Section title="Forbindelser til sagen" icon={<Link2 size={12} />}>
        <div className="flex flex-wrap gap-1.5">
          {m.links.map((l) => (
            <span key={l} className="flex items-center gap-1 rounded-[3px] border border-ink-700 bg-ink-850 py-0.5 pr-1 pl-2 text-[11.5px] text-ink-200">
              {l.startsWith("item:") ? (
                <button className="hover:underline" onClick={() => a.onOpenItem(l.slice(5))}>{labelFor(l)}</button>
              ) : (
                labelFor(l)
              )}
              <button aria-label={`Fjern forbindelse ${labelFor(l)}`} onClick={() => save({ links: m.links.filter((x) => x !== l) })} className="text-ink-400 hover:text-ink-100">
                <X size={12} />
              </button>
            </span>
          ))}
          {m.links.length === 0 && !linking && <span className="text-xs text-ink-400">Ingen endnu.</span>}
        </div>
        {linking ? (
          <select
            autoFocus
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) save({ links: [...m.links, e.target.value] });
              setLinking(false);
            }}
            onBlur={() => setLinking(false)}
            aria-label="Vælg person eller materiale"
            className="focus-ring mt-2 w-full rounded-[4px] border border-ink-600 bg-ink-850 px-2 py-1.5 text-[13px] text-ink-100"
          >
            <option value="">Vælg person eller materiale …</option>
            {linkOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        ) : (
          <Button className="mt-2 px-2 py-1 text-xs" onClick={() => setLinking(true)} disabled={linkOptions.length === 0}>
            <Plus size={12} /> Forbind person eller materiale
          </Button>
        )}
      </Section>
      <Section title="Note" icon={<FileText size={12} />}>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => note !== m.note && save({ note })}
          rows={4}
          placeholder="Hvorfor er stedet relevant? (deles med holdet)"
          aria-label="Note om stedet"
          className="focus-ring w-full resize-y rounded-[4px] border border-ink-700 bg-ink-850 p-2 text-[13px] text-ink-100 placeholder:text-ink-400"
        />
      </Section>
      {room.shared && (
        <div className="border-b border-ink-800 px-4 py-3">
          <Comments target={{ kind: "marker", id, label: m.name }} />
        </div>
      )}
      <div className="px-4 py-3">
        <Button
          variant="danger"
          className="w-full text-xs"
          onClick={() => {
            if (!confirm(`Fjern markeringen »${m.name}« for hele holdet?`)) return;
            room.remove("marker", id);
            a.onDeleted();
          }}
        >
          <Trash2 size={13} /> Fjern markering
        </Button>
      </div>
    </div>
  );
}

/* ================================================================ */
/* Search result (not yet added)                                     */
/* ================================================================ */

export function ResultDetails({ place, onAdd, a }: { place: RealPlace; onAdd: () => void; a: Omit<DetailActions, "onAddToBoard" | "onBoard" | "onOpenItem"> }) {
  return (
    <div data-testid="result-details">
      <Header kind="poi" title={place.name} onBack={a.onBack} badge={<Badge tone="neutral">Virkeligt sted · OpenStreetMap</Badge>} />
      <Section title="Sted" icon={<Building2 size={12} />}>
        <dl className="space-y-1.5 text-[13px]">
          <div>
            <dt className="text-[11px] text-ink-400">Adresse</dt>
            <dd className="text-ink-100">{place.address || "Ingen adresse registreret i OpenStreetMap"}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-400">Type</dt>
            <dd className="text-ink-200">{place.category}</dd>
          </div>
        </dl>
        <p className="mt-2 flex gap-1.5 text-[11.5px] leading-snug text-ink-400">
          <Info size={13} className="mt-px shrink-0" />
          Virkeligt sted. Det har ingen forbindelse til den fiktive sag.
        </p>
      </Section>
      <div className="space-y-2 px-4 py-3">
        <Button variant="primary" className="w-full" onClick={onAdd}>
          <Plus size={14} /> Tilføj til efterforskningen
        </Button>
        <div className="grid grid-cols-2 gap-1.5">
          <Button className="min-h-10 px-2 py-1.5 text-xs" onClick={a.onRouteFrom}>
            <Navigation size={13} /> Rute herfra
          </Button>
          <Button className="min-h-10 px-2 py-1.5 text-xs" onClick={a.onRouteTo}>
            <MapPin size={13} /> Rute hertil
          </Button>
        </div>
      </div>
    </div>
  );
}
