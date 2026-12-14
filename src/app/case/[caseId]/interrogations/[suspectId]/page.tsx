"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, ChevronLeft, CircleDot, FileSearch, FolderOpen, Lock, MessageSquareQuote, Sparkles, Unlock, UserRound } from "lucide-react";
import type { Question, QuestionCategory } from "@/types/case";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { availableQuestions, interrogationStatus } from "@/lib/game/progression";
import { Portrait } from "@/components/visuals/Portrait";
import { Badge, Button, ButtonLink, EmptyState, Panel, PanelHeader, cx } from "@/components/ui/primitives";

const CATEGORY_ORDER: QuestionCategory[] = ["Baggrund", "Alibi", "Relation", "Beviser", "Konfrontation"];

export default function InterrogationRoom() {
  const { suspectId } = useParams<{ suspectId: string }>();
  // Keyed so per-visit state (new markers, last answer) never leaks between suspects.
  return <Room key={suspectId} suspectId={suspectId} />;
}

function Room({ suspectId }: { suspectId: string }) {
  const { data, flags, progress, ask, ui } = useActiveCase();
  const [lastAsked, setLastAsked] = useState<string | null>(null);
  /** What was open just before the last question, so we can show what the answer unlocked. */
  const [before, setBefore] = useState<{ questions: Set<string>; items: Set<string> } | null>(null);
  const lastRef = useRef<HTMLDivElement>(null);
  const questionsRef = useRef<HTMLDivElement>(null);
  const inter = data.interrogations.find((i) => i.suspectId === suspectId);
  const s = data.suspects.find((x) => x.id === suspectId);
  const availableIds = inter ? availableQuestions(inter, flags).map((q) => q.id) : [];
  const seenKey = `casefile.seenq.${data.meta.id}.${suspectId}`;
  /** Questions the player had already seen offered when this visit started (local UI memory only). */
  const [seenAtStart, setSeenAtStart] = useState<Set<string> | null>(null);

  useEffect(() => {
    if (seenAtStart) return;
    let stored: string[] | null = null;
    try {
      stored = JSON.parse(localStorage.getItem(seenKey) ?? "null");
    } catch {
      stored = null;
    }
    // First visit: nothing is "new" yet – everything on offer is the starting set.
    setSeenAtStart(new Set(Array.isArray(stored) ? stored : availableIds));
  }, [seenAtStart, seenKey, availableIds]);

  const availableKey = availableIds.join("|");
  useEffect(() => {
    if (!seenAtStart || !availableKey) return;
    try {
      const prev: string[] = JSON.parse(localStorage.getItem(seenKey) ?? "[]");
      localStorage.setItem(seenKey, JSON.stringify(Array.from(new Set([...(Array.isArray(prev) ? prev : []), ...availableKey.split("|")]))));
    } catch {
      /* storage unavailable – "new" markers are only a convenience */
    }
  }, [seenAtStart, seenKey, availableKey]);

  useEffect(() => {
    if (lastAsked) lastRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [lastAsked]);

  if (!inter || !s) return <EmptyState title="Afhøringen findes ikke." />;

  const asked = new Set(progress.askedQuestions);
  const st = interrogationStatus(inter, flags, asked);
  const available = availableQuestions(inter, flags);
  const pending = available.filter((q) => !asked.has(q.id));
  const locked = inter.questions.length - available.length;
  const transcript = progress.askedQuestions
    .map((id) => inter.questions.find((q) => q.id === id))
    .filter((q): q is Question => !!q);

  const onAsk = (q: Question) => {
    setBefore({ questions: new Set(availableIds), items: new Set(progress.discovered) });
    ask(s.id, q.id);
    setLastAsked(q.id);
  };

  // What the latest answer opened up
  const unlockedQuestions = before ? pending.filter((q) => !before.questions.has(q.id)) : [];
  const unlockedItems = before
    ? progress.discovered.filter((id) => !before.items.has(id)).map((id) => data.items.find((i) => i.id === id)!).filter(Boolean)
    : [];
  const isNewQuestion = (q: Question) =>
    unlockedQuestions.some((u) => u.id === q.id) || (seenAtStart !== null && !seenAtStart.has(q.id));
  const toQuestions = () => questionsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  // Where to go when this person has nothing more to say right now
  const others = data.interrogations
    .filter((i) => i.suspectId !== s.id)
    .map((i) => ({ i, st: interrogationStatus(i, flags, asked), p: data.suspects.find((x) => x.id === i.suspectId)! }))
    .filter((o) => o.p && o.st.available > o.st.asked);
  const unseenCount = progress.discovered.filter((id) => !progress.viewed.includes(id)).length;

  /** Evidence a question is based on (from its viewed: conditions) – shown as a confrontation chip. */
  const basedOn = (q: Question) =>
    [...(q.requires ?? []), ...(q.requiresAny ?? [])]
      .filter((f) => f.startsWith("viewed:") && flags.has(f))
      .map((f) => data.items.find((i) => i.id === f.slice(7)))
      .filter(Boolean)
      .slice(0, 2);

  return (
    <>
      <Link href={`/case/${data.meta.id}/interrogations`} className="mb-4 inline-flex items-center gap-1 text-xs text-ink-400 hover:text-ink-200">
        <ChevronLeft size={14} /> Alle afhøringer
      </Link>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        {/* Question panel */}
        <div className="space-y-4 lg:sticky lg:top-16 lg:max-h-[calc(100vh-5rem)] lg:overflow-y-auto">
          <Panel className="flex gap-3 p-3">
            <div className="w-20 shrink-0 overflow-hidden rounded-sm border border-ink-700">
              <Portrait id={s.portrait} />
            </div>
            <div className="min-w-0">
              <div className="font-semibold text-ink-50">{s.name}</div>
              <div className="text-xs text-ink-400">{s.role}</div>
              <div className="mt-2 flex flex-wrap gap-1">
                <Badge tone={st.label === "Nye spørgsmål" ? "red" : "neutral"}>{st.label}</Badge>
              </div>
              <ButtonLink href={`/case/${data.meta.id}/suspects/${s.id}`} variant="ghost" className="mt-1 -ml-3 px-3 py-1 text-xs">
                <UserRound size={12} /> Profil
              </ButtonLink>
            </div>
          </Panel>

          <Panel>
            <div ref={questionsRef} className="scroll-mt-20" />
            <PanelHeader title="Vælg et spørgsmål" meta={`${pending.length} ustillede`} />
            <div className="p-2">
              {pending.length === 0 && (
                <div className="space-y-3 px-2 py-3 text-sm text-ink-300" data-testid="interrogation-next">
                  <p>
                    {s.name.split(" ")[0]} har ikke mere at sige lige nu. Nye spørgsmål dukker op, når du finder noget, der kan konfrontere {s.name.split(" ")[0]}.
                  </p>
                  <div className="text-[10px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Gå videre</div>
                  <div className="flex flex-col gap-1.5">
                    {others.slice(0, 3).map((o) => (
                      <Link
                        key={o.p.id}
                        href={`/case/${data.meta.id}/interrogations/${o.p.id}`}
                        className="focus-ring flex min-h-10 items-center justify-between gap-2 rounded-[4px] border border-ink-700 bg-ink-900 px-3 py-2 text-[13px] text-ink-100 hover:border-ink-500"
                      >
                        <span>Afhør {o.p.name}</span>
                        <Badge tone={o.st.label === "Nye spørgsmål" ? "red" : "outline"}>{o.st.available - o.st.asked} spm.</Badge>
                      </Link>
                    ))}
                    <Link
                      href={`/case/${data.meta.id}/evidence`}
                      className="focus-ring flex min-h-10 items-center justify-between gap-2 rounded-[4px] border border-ink-700 bg-ink-900 px-3 py-2 text-[13px] text-ink-100 hover:border-ink-500"
                    >
                      <span className="flex items-center gap-1.5">
                        <FolderOpen size={13} /> Gennemgå beviserne
                      </span>
                      {unseenCount > 0 && <Badge tone="red">{unseenCount} ikke åbnet</Badge>}
                    </Link>
                  </div>
                </div>
              )}
              {CATEGORY_ORDER.map((cat) => {
                const qs = pending.filter((q) => q.category === cat);
                if (!qs.length) return null;
                return (
                  <div key={cat} className="mb-2">
                    <div className={cx("px-2 pt-2 pb-1 text-[10px] font-semibold tracking-[0.16em] uppercase", cat === "Konfrontation" ? "text-signal-400" : "text-ink-400")}>{cat}</div>
                    {qs.map((q) => (
                      <button
                        key={q.id}
                        onClick={() => onAsk(q)}
                        className={cx(
                          "focus-ring mb-1 w-full animate-fade-in rounded-[4px] border px-3 py-2.5 text-left text-[13px] leading-snug transition-colors",
                          cat === "Konfrontation"
                            ? "border-signal-700/60 bg-signal-700/10 text-ink-50 hover:bg-signal-700/25"
                            : "border-ink-700 bg-ink-900 text-ink-100 hover:border-ink-500 hover:bg-ink-800",
                        )}
                      >
                        {isNewQuestion(q) && (
                          <span className="mr-1.5 inline-block rounded-[3px] bg-signal-600 px-1 align-[1px] text-[9.5px] font-semibold tracking-wider text-white uppercase">Ny</span>
                        )}
                        {q.text}
                        {basedOn(q).length > 0 && (
                          <span className="mt-1.5 flex flex-wrap gap-1">
                            {basedOn(q).map((i) => (
                              <span key={i!.id} className="rounded-[3px] bg-ink-750 px-1.5 py-0.5 font-mono text-[10px] text-ink-300">
                                Bygger på {i!.code}
                              </span>
                            ))}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                );
              })}
              {locked > 0 && (
                <div className="mx-1 mt-2 flex items-start gap-2 rounded-[4px] border border-dashed border-ink-700 px-3 py-2.5 text-xs text-ink-400">
                  <Lock size={12} className="mt-0.5 shrink-0" />
                  {locked} spørgsmål mere er låst. De åbner, når du finder mere i sagen.
                </div>
              )}
            </div>
          </Panel>
        </div>

        {/* Transcript */}
        <Panel className="min-h-[60vh]">
          <div className="flex items-center justify-between border-b border-ink-700 px-5 py-3">
            <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-ink-300 uppercase">
              <CircleDot size={12} className="animate-pulse text-signal-500" /> Afhøringsudskrift
            </div>
            <div className="hidden truncate pl-3 font-mono text-[11px] text-ink-400 sm:block">{inter.room}</div>
          </div>
          <div className="space-y-6 p-5 md:p-7">
            <p className="border-l-2 border-ink-600 pl-3 text-sm text-ink-400 italic">{inter.intro}</p>
            {transcript.length === 0 && (
              <div className="py-10 text-center text-sm text-ink-400">
                <MessageSquareQuote className="mx-auto mb-2 text-ink-400" />
                <span className="hidden lg:inline">Vælg et spørgsmål til venstre for at begynde.</span>
                <span className="lg:hidden">Vælg et spørgsmål ovenfor for at begynde.</span>
              </div>
            )}
            {transcript.map((q, idx) => (
              <div key={q.id} ref={q.id === lastAsked ? lastRef : undefined} className={cx("scroll-mt-20 space-y-2.5", q.id === lastAsked && "animate-slide-up")}>
                <div className="flex gap-3">
                  <span className="mt-0.5 w-14 shrink-0 font-mono text-[10.5px] font-semibold tracking-wider text-signal-400 uppercase">Efterf.</span>
                  <p className="text-[14px] font-medium text-ink-50">{q.text}</p>
                </div>
                {q.answer.map((a, i) =>
                  a.by === "note" ? (
                    <div key={i} className="ml-[68px] text-[13px] text-ink-400 italic">
                      [{a.text}]
                    </div>
                  ) : (
                    <div key={i} className="flex gap-3">
                      <span
                        className={cx(
                          "mt-0.5 w-14 shrink-0 font-mono text-[10.5px] font-semibold tracking-wider uppercase",
                          a.by === "detective" ? "text-signal-400" : "text-ink-400",
                        )}
                      >
                        {a.by === "detective" ? "Efterf." : s.name.split(" ")[0].slice(0, 8)}
                      </span>
                      <p className="text-[14px] leading-relaxed text-ink-200">{a.text}</p>
                    </div>
                  ),
                )}
                {q.leadNote && (
                  <div className="ml-[68px] flex items-center gap-2 rounded-[4px] border border-amber-cf/30 bg-amber-cf/10 px-3 py-2 text-[12.5px] text-amber-cf">
                    <Sparkles size={13} /> {q.leadNote}
                  </div>
                )}
                {q.id === lastAsked && (unlockedQuestions.length > 0 || unlockedItems.length > 0) && (
                  <div className="ml-[68px] space-y-1.5 rounded-[4px] border border-ok/30 bg-ok/10 px-3 py-2 text-[12.5px] text-ok" data-testid="answer-unlocked" role="status">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <Unlock size={13} /> Svaret åbnede:
                    </div>
                    {unlockedQuestions.length > 0 && (
                      <div>
                        {unlockedQuestions.length} nyt{unlockedQuestions.length > 1 ? "e" : ""} spørgsmål (markeret »Ny«)
                      </div>
                    )}
                    {unlockedItems.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        Nyt materiale:
                        {unlockedItems.map((it) => (
                          <button
                            key={it.id}
                            onClick={() => ui.openItem(it.id)}
                            className="focus-ring rounded-[3px] border border-ok/40 px-1.5 py-0.5 font-mono text-[11px] text-ok hover:bg-ok/15"
                            title={it.title}
                          >
                            {it.code} {it.title}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {idx < transcript.length - 1 && <div className="ml-[68px] border-b border-ink-800 pt-2" />}
              </div>
            ))}
            {transcript.length > 0 && (
              // Below lg the question list sits above the transcript, so offer a way back up.
              <div className="lg:hidden">
                <Button variant={pending.length ? "primary" : "secondary"} className="w-full" onClick={toQuestions}>
                  <ArrowUp size={15} /> {pending.length ? `Næste spørgsmål (${pending.length} tilbage)` : "Se hvor du kan gå videre"}
                </Button>
              </div>
            )}
          </div>
          {transcript.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-ink-700 px-5 py-3 text-xs text-ink-400">
              <FileSearch size={13} /> Tjek forklaringen mod materialet:
              {s.linkedItems
                .filter((id) => progress.discovered.includes(id))
                .slice(0, 6)
                .map((id) => {
                  const item = data.items.find((i) => i.id === id)!;
                  return (
                    <button key={id} onClick={() => ui.openItem(id)} title={item.title} className="focus-ring min-h-8 rounded-[3px] bg-ink-750 px-2 py-1 font-mono text-[11px] text-ink-200 hover:bg-ink-700">
                      {item.code}
                    </button>
                  );
                })}
            </div>
          )}
        </Panel>
      </div>
    </>
  );
}
