"use client";

import { useEffect, useState } from "react";
import { BookmarkCheck, NotebookPen, X } from "lucide-react";
import { useCase } from "@/lib/game/store";

export function Notebook({ caseId, onClose, onOpenItem }: { caseId: string; onClose: () => void; onOpenItem: (id: string) => void }) {
  const { data, progress, setNotebook } = useCase(caseId);
  const [text, setText] = useState(progress.notebook);

  useEffect(() => {
    const t = setTimeout(() => text !== progress.notebook && setNotebook(text), 400);
    return () => clearTimeout(t);
  }, [text, progress.notebook, setNotebook]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!data) return null;
  const relevant = data.items.filter((i) => progress.relevant.includes(i.id));
  const noted = data.items.filter((i) => progress.notes[i.id]);

  return (
    <div className="fixed inset-0 z-50 flex animate-fade-in justify-end bg-black/60" onClick={onClose}>
      <div className="flex h-full w-full max-w-md animate-slide-up flex-col border-l border-ink-700 bg-ink-900" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between border-b border-ink-700 px-5 py-4">
          <h2 className="flex items-center gap-2 text-sm font-semibold tracking-wide text-ink-50">
            <NotebookPen size={16} className="text-signal-400" /> Notesbog
          </h2>
          <button onClick={onClose} className="rounded p-1 text-ink-300 hover:bg-ink-800" aria-label="Luk">
            <X size={18} />
          </button>
        </header>
        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Generelle noter og teorier</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              placeholder="Hvem lyver? Hvad passer ikke sammen?"
              className="focus-ring w-full rounded border border-ink-600 bg-ink-950 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-400"
            />
          </label>
          <section>
            <h3 className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Markeret relevant ({relevant.length})</h3>
            {relevant.length === 0 ? (
              <p className="text-sm text-ink-400">Ingen endnu. Markér materiale som relevant i bevisvisningen.</p>
            ) : (
              <ul className="space-y-1">
                {relevant.map((i) => (
                  <li key={i.id}>
                    <button onClick={() => onOpenItem(i.id)} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm text-ink-200 hover:bg-ink-800">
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
              <p className="text-sm text-ink-400">Ingen noter endnu.</p>
            ) : (
              <ul className="space-y-2">
                {noted.map((i) => (
                  <li key={i.id}>
                    <button onClick={() => onOpenItem(i.id)} className="w-full rounded border border-ink-700 bg-ink-850 p-3 text-left hover:border-ink-600">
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
      </div>
    </div>
  );
}
