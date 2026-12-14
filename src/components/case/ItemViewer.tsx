"use client";

import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, Eye, NotebookPen, X } from "lucide-react";
import { useCase } from "@/lib/game/store";
import { DocumentRenderer } from "@/components/doc/DocumentRenderer";
import { Badge, Button } from "@/components/ui/primitives";

/** Full detail view of an evidence item or document, with relevance flag and notes. */
export function ItemViewer({ caseId, itemId, onClose }: { caseId: string; itemId: string; onClose: () => void }) {
  const { data, progress, view, toggleRelevant, setNote } = useCase(caseId);
  const item = data?.items.find((i) => i.id === itemId);
  const [note, setLocalNote] = useState(progress.notes[itemId] ?? "");

  useEffect(() => {
    if (item && progress.discovered.includes(item.id)) view(item.id);
  }, [item, progress.discovered, view]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Debounced note save
  useEffect(() => {
    const t = setTimeout(() => {
      if ((progress.notes[itemId] ?? "") !== note) setNote(itemId, note);
    }, 400);
    return () => clearTimeout(t);
  }, [note, itemId, progress.notes, setNote]);

  if (!item || !data) return null;
  const locked = !progress.discovered.includes(item.id);
  const relevant = progress.relevant.includes(item.id);
  const suspects = data.suspects.filter((s) => item.linkedSuspects.includes(s.id));

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in justify-end bg-black/70 backdrop-blur-[2px]" onClick={onClose}>
      <div
        className="flex h-full w-full max-w-[1100px] animate-slide-up flex-col border-l border-ink-700 bg-ink-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
      >
        <header className="border-b border-ink-700 px-4 py-3 sm:px-5 sm:py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-signal-400">{item.code}</span>
                <Badge>{item.kind === "document" ? "Dokument" : "Bevis"}</Badge>
                <Badge tone="outline">{item.category}</Badge>
              </div>
              <h2 className="mt-1.5 text-base font-semibold text-ink-50 sm:text-lg">{item.title}</h2>
            </div>
            <button
              onClick={onClose}
              className="focus-ring -mt-1 -mr-1 flex h-11 shrink-0 items-center gap-1 rounded px-2.5 text-sm text-ink-300 hover:bg-ink-800 hover:text-ink-50"
              aria-label="Luk"
              title="Luk (Esc)"
            >
              <X size={20} />
              <span className="sm:hidden">Luk</span>
            </button>
          </div>
          {!locked && (
            // The relevance toggle lives in the header so it is always in reach, also on phones
            // where the metadata column sits far below the document.
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                variant={relevant ? "primary" : "secondary"}
                className="min-h-10 px-3 py-1.5 text-[13px]"
                onClick={() => toggleRelevant(item.id)}
                aria-pressed={relevant}
              >
                {relevant ? <BookmarkCheck size={15} /> : <Bookmark size={15} />}
                {relevant ? "Markeret som relevant" : "Markér som relevant"}
              </Button>
              <span className="text-[11.5px] text-ink-400">
                {relevant ? "Du finder det under »Relevante« i arkivet." : "Gem det, der kan blive vigtigt."}
              </span>
            </div>
          )}
        </header>

        {locked ? (
          <div className="grid flex-1 place-items-center p-10 text-center text-sm text-ink-400">Dette materiale er endnu ikke tilgængeligt i sagen.</div>
        ) : (
          // Below lg: one scroll container (document at natural height, metadata/notes below).
          // From lg: two independently scrolling columns side by side.
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain lg:grid lg:grid-cols-[1fr_320px] lg:overflow-hidden">
            <div className="bg-ink-950/60 p-5 md:p-8 lg:overflow-y-auto">
              <DocumentRenderer item={item} police={`${data.meta.police} · ${data.meta.journal}`} />
            </div>
            <aside className="border-t border-ink-700 bg-ink-850 lg:overflow-y-auto lg:border-t-0 lg:border-l">
              <section className="space-y-2.5 border-b border-ink-700 p-5 text-sm">
                <Meta label="Bevisnummer" value={item.code} />
                <Meta label="Kategori" value={item.category} />
                <Meta label="Dato / tid" value={item.datetime} />
                {item.location && <Meta label="Sted" value={item.location} />}
                <Meta label="Kilde" value={item.source} />
              </section>
              <section className="border-b border-ink-700 p-5">
                <h3 className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Beskrivelse</h3>
                <p className="text-sm leading-relaxed text-ink-200">{item.summary}</p>
              </section>
              {item.observations.length > 0 && (
                <section className="border-b border-ink-700 p-5">
                  <h3 className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">
                    <Eye size={12} /> Observationer
                  </h3>
                  <ul className="space-y-2 text-sm leading-relaxed text-ink-200">
                    {item.observations.map((o) => (
                      <li key={o} className="relative pl-3.5 before:absolute before:top-[9px] before:left-0 before:h-1 before:w-1 before:rounded-full before:bg-signal-500">
                        {o}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {suspects.length > 0 && (
                <section className="border-b border-ink-700 p-5">
                  <h3 className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Tilknyttede personer</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {suspects.map((s) => (
                      <Badge key={s.id} tone="outline">
                        {s.name}
                      </Badge>
                    ))}
                  </div>
                </section>
              )}
              <section className="p-5">
                <label className="block">
                  <span className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">
                    <NotebookPen size={12} /> Personlige noter
                  </span>
                  <textarea
                    value={note}
                    onChange={(e) => setLocalNote(e.target.value)}
                    rows={6}
                    placeholder="Skriv dine observationer om dette materiale …"
                    className="focus-ring w-full resize-y rounded border border-ink-600 bg-ink-900 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-400"
                  />
                  <span className="mt-1 block text-[11px] text-ink-400">Gemmes automatisk.</span>
                </label>
              </section>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-[96px_1fr] gap-2">
      <span className="text-[11px] tracking-wide text-ink-400 uppercase">{label}</span>
      <span className="text-ink-100">{value}</span>
    </div>
  );
}
