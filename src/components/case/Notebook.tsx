"use client";

import { useEffect, useRef, useState } from "react";
import { Bookmark, BookmarkCheck, Check, NotebookPen, X } from "lucide-react";
import { useCase } from "@/lib/game/store";

export function Notebook({ caseId, onClose, onOpenItem }: { caseId: string; onClose: () => void; onOpenItem: (id: string) => void }) {
  const { data, progress, setNotebook } = useCase(caseId);
  const [text, setText] = useState(progress.notebook);

  useEffect(() => {
    const t = setTimeout(() => text !== progress.notebook && setNotebook(text), 400);
    return () => clearTimeout(t);
  }, [text, progress.notebook, setNotebook]);

  // Closing right after typing must not lose the last words: save on unmount.
  const latest = useRef({ text, saved: progress.notebook, setNotebook });
  useEffect(() => {
    latest.current = { text, saved: progress.notebook, setNotebook };
  });
  useEffect(
    () => () => {
      const { text: t, saved: s, setNotebook: save } = latest.current;
      if (t !== s) save(t);
    },
    [],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Focus the text field when the notebook opens on larger screens (on phones the keyboard
  // would cover the lists below, so leave it to the player).
  useEffect(() => {
    if (window.matchMedia("(min-width: 768px)").matches) document.getElementById("notebook-text")?.focus({ preventScroll: true });
  }, []);

  if (!data) return null;
  const saved = text === progress.notebook;
  const relevant = data.items.filter((i) => progress.relevant.includes(i.id));
  const noted = data.items.filter((i) => progress.notes[i.id]);

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in justify-end bg-black/60" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="notebook-title"
        data-testid="notebook"
        className="flex h-full w-full max-w-md animate-slide-up flex-col border-l border-ink-700 bg-ink-900"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center gap-3 border-b border-ink-700 py-2 pr-2 pl-5">
          <h2 id="notebook-title" className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink-50">
            <NotebookPen size={16} className="text-signal-400" /> Notesbog
          </h2>
          <span className="flex items-center gap-1 text-[11px] text-ink-400" aria-live="polite">
            {saved ? (
              <>
                <Check size={12} className="text-ok" /> Gemt
              </>
            ) : (
              "Gemmer …"
            )}
          </span>
          <button onClick={onClose} className="focus-ring ml-auto grid h-10 w-10 place-items-center rounded text-ink-300 hover:bg-ink-800 hover:text-ink-50" aria-label="Luk">
            <X size={20} />
          </button>
        </header>
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Dine noter og teorier</span>
            <textarea
              id="notebook-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={8}
              placeholder="Hvem lyver? Hvad passer ikke sammen? Det gemmes automatisk."
              className="focus-ring w-full rounded border border-ink-600 bg-ink-950 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-400"
            />
          </label>
          <section>
            <h3 className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Markeret relevant ({relevant.length})</h3>
            {relevant.length === 0 ? (
              <p className="flex gap-2 text-sm text-ink-400">
                <Bookmark size={14} className="mt-0.5 shrink-0" />
                <span>Ingen endnu. Åbn et bevis eller dokument, og tryk »Markér som relevant«.</span>
              </p>
            ) : (
              <ul className="space-y-1">
                {relevant.map((i) => (
                  <li key={i.id}>
                    <button onClick={() => onOpenItem(i.id)} className="focus-ring flex min-h-10 w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm text-ink-200 hover:bg-ink-800">
                      <BookmarkCheck size={14} className="text-signal-400" />
                      <span className="font-mono text-xs text-ink-400">{i.code}</span> {i.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h3 className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Noter på materiale ({noted.length})</h3>
            {noted.length === 0 ? (
              <p className="text-sm text-ink-400">Ingen endnu. Du kan skrive en note på hvert bevis og dokument.</p>
            ) : (
              <ul className="space-y-2">
                {noted.map((i) => (
                  <li key={i.id}>
                    <button onClick={() => onOpenItem(i.id)} className="focus-ring w-full rounded border border-ink-700 bg-ink-850 p-3 text-left hover:border-ink-600">
                      <div className="font-mono text-[11px] text-signal-400">
                        {i.code} · <span className="text-ink-300">{i.title}</span>
                      </div>
                      <p className="mt-1 text-sm whitespace-pre-wrap text-ink-200">{progress.notes[i.id]}</p>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        {/* Phones: a close button within reach of the thumb. */}
        <div className="border-t border-ink-800 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
          <button onClick={onClose} className="focus-ring min-h-11 w-full rounded-[4px] border border-ink-600 bg-ink-800 text-sm font-medium text-ink-100 hover:bg-ink-750">
            Luk notesbogen
          </button>
        </div>
      </div>
    </div>
  );
}
