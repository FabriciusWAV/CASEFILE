"use client";

import { useMemo, useState } from "react";
import { Bookmark, Check, Circle, LayoutGrid, List, Lock, Search } from "lucide-react";
import type { ItemKind } from "@/types/case";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { ItemCard } from "./ItemCard";
import { Badge, Button, Panel, cx } from "@/components/ui/primitives";
import { ScrollTable } from "@/components/ui/ScrollTable";

/** Shared archive view for evidence and documents: search, category filter, relevance filter, grid/list. */
export function ItemArchive({ kind }: { kind: ItemKind }) {
  const { data, progress, ui } = useActiveCase();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("Alle");
  const [show, setShow] = useState<"all" | "new" | "relevant">("all");
  const [view, setView] = useState<"grid" | "list">(kind === "evidence" ? "grid" : "list");

  const all = data.items.filter((i) => i.kind === kind);
  const discovered = all.filter((i) => progress.discovered.includes(i.id));
  const lockedCount = all.length - discovered.length;
  const categories = ["Alle", ...Array.from(new Set(discovered.map((i) => i.category)))];

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return discovered
      .filter((i) => cat === "Alle" || i.category === cat)
      .filter((i) => show !== "relevant" || progress.relevant.includes(i.id))
      .filter((i) => show !== "new" || !progress.viewed.includes(i.id))
      .filter((i) => !term || `${i.code} ${i.title} ${i.summary} ${i.source}`.toLowerCase().includes(term))
      .sort((a, b) => a.code.localeCompare(b.code, "da", { numeric: true }));
  }, [discovered, cat, show, q, progress.relevant, progress.viewed]);
  const newCount = discovered.filter((i) => !progress.viewed.includes(i.id)).length;
  const relevantCount = discovered.filter((i) => progress.relevant.includes(i.id)).length;
  const noun = kind === "evidence" ? "beviser" : "dokumenter";

  return (
    <>
      <Panel className="mb-5 flex flex-wrap items-center gap-3 p-3">
        <label className="relative w-full min-w-[200px] flex-1 sm:w-auto">
          <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Søg i titel, nummer eller kilde …"
            aria-label="Søg i materialet"
            className="focus-ring w-full rounded border border-ink-600 bg-ink-900 py-2 pr-3 pl-9 text-sm text-ink-100 placeholder:text-ink-400"
          />
        </label>
        <div className="flex flex-wrap gap-1">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={cx(
                "focus-ring min-h-9 rounded-[4px] border px-2.5 py-1.5 text-xs",
                c === cat ? "border-signal-600 bg-signal-700/25 text-signal-300" : "border-ink-700 text-ink-300 hover:border-ink-500",
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex rounded-[4px] border border-ink-700 p-0.5">
          <button onClick={() => setView("grid")} className={cx("focus-ring rounded-[3px] p-2", view === "grid" ? "bg-ink-700 text-ink-50" : "text-ink-400")} aria-label="Gittervisning" aria-pressed={view === "grid"}>
            <LayoutGrid size={15} />
          </button>
          <button onClick={() => setView("list")} className={cx("focus-ring rounded-[3px] p-2", view === "list" ? "bg-ink-700 text-ink-50" : "text-ink-400")} aria-label="Listevisning" aria-pressed={view === "list"}>
            <List size={15} />
          </button>
        </div>
        {/* Status filter + overview: what is new, what is marked */}
        <div className="flex w-full flex-wrap items-center gap-1 border-t border-ink-800 pt-3" role="group" aria-label="Vis">
          {(
            [
              ["all", `Alle (${discovered.length})`, null],
              ["new", `Ikke åbnet (${newCount})`, <Circle key="n" size={9} className="fill-signal-500 text-signal-500" />],
              ["relevant", `Relevante (${relevantCount})`, <Bookmark key="r" size={12} />],
            ] as const
          ).map(([id, label, icon]) => (
            <button
              key={id}
              onClick={() => setShow(id)}
              aria-pressed={show === id}
              className={cx(
                "focus-ring flex min-h-9 items-center gap-1.5 rounded-[4px] border px-2.5 py-1.5 text-xs",
                show === id ? "border-ink-400 bg-ink-700 text-ink-50" : "border-ink-700 text-ink-300 hover:border-ink-500",
              )}
            >
              {icon}
              {label}
            </button>
          ))}
          <span className="ml-auto hidden text-[11.5px] text-ink-400 md:inline">
            {newCount > 0 ? `${newCount} ${noun} er ikke åbnet endnu` : `Du har åbnet alle fremskaffede ${noun}`}
          </span>
        </div>
      </Panel>

      {filtered.length === 0 ? (
        <div className="rounded-md border border-dashed border-ink-700 p-8 text-center text-sm text-ink-400">
          {show === "relevant" && relevantCount === 0
            ? "Du har ikke markeret noget som relevant endnu. Åbn et bevis eller dokument, og tryk »Markér som relevant«."
            : show === "new" && newCount === 0
              ? `Du har åbnet alle fremskaffede ${noun}.`
              : "Intet materiale matcher filtrene."}
          {(q || cat !== "Alle" || show !== "all") && (
            <div className="mt-3">
              <Button
                variant="ghost"
                className="text-xs"
                onClick={() => {
                  setQ("");
                  setCat("Alle");
                  setShow("all");
                }}
              >
                Nulstil filtre
              </Button>
            </div>
          )}
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((i) => (
            <ItemCard
              key={i.id}
              item={i}
              isNew={!progress.viewed.includes(i.id)}
              relevant={progress.relevant.includes(i.id)}
              hasNote={!!progress.notes[i.id]}
              onOpen={() => ui.openItem(i.id)}
            />
          ))}
        </div>
      ) : (
        <Panel className="overflow-hidden">
          <ScrollTable label="Materialeliste" fadeFrom="from-ink-850" hintClassName="px-3 pb-2 text-ink-400">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-ink-700 text-left text-[10px] tracking-[0.14em] text-ink-400 uppercase">
                  <th className="p-3">Nr.</th>
                  <th className="p-3">Titel</th>
                  <th className="p-3">Kategori</th>
                  <th className="p-3">Dato / tid</th>
                  <th className="p-3">Kilde</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((i) => (
                  <tr
                    key={i.id}
                    onClick={() => ui.openItem(i.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        ui.openItem(i.id);
                      }
                    }}
                    tabIndex={0}
                    className={cx("focus-ring cursor-pointer border-b border-ink-800 hover:bg-ink-800", !progress.viewed.includes(i.id) && "bg-signal-700/[0.06]")}
                  >
                    <td className="p-3 font-mono text-xs text-signal-400">{i.code}</td>
                    <td className="p-3 text-ink-50">
                      {i.title}
                      {!progress.viewed.includes(i.id) && (
                        <Badge tone="red" className="ml-2">
                          Ny
                        </Badge>
                      )}
                    </td>
                    <td className="p-3 text-ink-300">{i.category}</td>
                    <td className="p-3 font-mono text-xs text-ink-400">{i.datetime}</td>
                    <td className="p-3 text-xs text-ink-400">{i.source}</td>
                    <td className="p-3 text-right whitespace-nowrap">
                      {progress.relevant.includes(i.id) && <Bookmark size={14} className="inline fill-signal-500 text-signal-500" aria-label="Markeret relevant" />}
                      {progress.viewed.includes(i.id) && <Check size={14} className="ml-2 inline text-ink-400" aria-label="Set" />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollTable>
        </Panel>
      )}

      {lockedCount > 0 && (
        <div className="mt-5 flex items-center gap-2 rounded-md border border-ink-800 bg-ink-900/60 px-4 py-3 text-xs text-ink-400">
          <Lock size={13} className="text-ink-400" />
          {lockedCount} {kind === "evidence" ? "bevis(er)" : "dokument(er)"} mangler endnu. Nyt materiale dukker op, når du åbner materiale og afhører personer.
        </div>
      )}
    </>
  );
}
