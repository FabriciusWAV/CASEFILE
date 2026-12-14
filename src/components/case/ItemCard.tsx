"use client";

import { Bookmark, Check, FileText, Fingerprint, Lock, MessageSquare, Phone, Receipt, ScanEye, StickyNote, Video } from "lucide-react";
import type { CaseItem, EvidenceCategory } from "@/types/case";
import { Scene } from "@/components/visuals/Scene";
import { cx } from "@/components/ui/primitives";

const ICONS: Record<EvidenceCategory, typeof FileText> = {
  Gerningsstedsfoto: ScanEye,
  "Teknisk spor": Fingerprint,
  "Digitalt spor": MessageSquare,
  Telefondata: Phone,
  Overvågning: Video,
  Økonomi: Receipt,
  "Personligt dokument": StickyNote,
  Vidneudsagn: MessageSquare,
  Rapport: FileText,
  Registerudtræk: FileText,
};

export function ItemCard({
  item,
  isNew,
  relevant,
  hasNote,
  onOpen,
  compact,
}: {
  item: CaseItem;
  isNew?: boolean;
  relevant?: boolean;
  hasNote?: boolean;
  onOpen: () => void;
  compact?: boolean;
}) {
  const Icon = ICONS[item.category];
  // isNew === false means the player has opened it; undefined means the caller does not track it.
  const seen = isNew === false;
  return (
    <button
      onClick={onOpen}
      className={cx(
        "focus-ring group flex flex-col overflow-hidden rounded-md border bg-ink-850 text-left transition-all hover:-translate-y-0.5 hover:border-ink-500 hover:bg-ink-800",
        isNew ? "border-signal-700/70" : "border-ink-700",
      )}
    >
      {!compact && (
        <div className="relative aspect-[16/9] overflow-hidden border-b border-ink-700 bg-ink-900">
          {item.thumbnail ? (
            <Scene id={item.thumbnail} sizes="(min-width: 768px) 320px, 50vw" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
          ) : (
            <div className="grid-bg flex h-full w-full items-center justify-center">
              <div className={cx("paper flex h-[78%] w-[52%] flex-col gap-1.5 rounded-[2px] p-3", item.kind === "evidence" && "w-[44%]")}>
                <div className="h-1.5 w-2/3 rounded-sm bg-paper-ink/40" />
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="h-1 rounded-sm bg-paper-ink/15" style={{ width: `${90 - ((i * 13) % 35)}%` }} />
                ))}
                <Icon size={16} className="mt-auto self-end text-paper-ink/40" />
              </div>
            </div>
          )}
          <div className="absolute top-2 left-2 flex items-center gap-1">
            <span className="rounded-[3px] bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-50">{item.code}</span>
            {isNew && <span className="rounded-[3px] bg-signal-600 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase">Ny</span>}
          </div>
          {(relevant || hasNote) && (
            <div className="absolute top-2 right-2 flex gap-1 rounded-[3px] bg-black/70 p-1 text-ink-50">
              {relevant && <Bookmark size={14} className="fill-signal-500 text-signal-500" aria-hidden />}
              {hasNote && <StickyNote size={14} className="text-amber-cf" aria-hidden />}
            </div>
          )}
        </div>
      )}
      <div className={cx("flex flex-1 flex-col gap-1.5", compact ? "p-3.5" : "p-2.5 sm:p-3.5")}>
        <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
          <Icon size={12} className="shrink-0" />
          <span className="truncate">{item.category}</span>
          {compact && (
            <span className="ml-auto flex shrink-0 items-center gap-1.5">
              {isNew && <span className="rounded-[3px] bg-signal-600 px-1 text-[9.5px] text-white">Ny</span>}
              <span className="font-mono text-signal-400">{item.code}</span>
            </span>
          )}
        </div>
        <div className="text-[13px] font-medium leading-snug text-ink-50 sm:text-sm">{item.title}</div>
        <div className={cx("line-clamp-2 text-xs leading-relaxed text-ink-400", !compact && "hidden sm:block")}>{item.summary}</div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-2 gap-y-1 pt-1">
          <span className="font-mono text-[10.5px] text-ink-400">{item.datetime}</span>
          <span className="flex items-center gap-2 text-[10.5px]">
            {relevant && (
              <span className="flex items-center gap-0.5 text-signal-300">
                <Bookmark size={11} className="fill-current" aria-hidden /> Relevant
              </span>
            )}
            {seen ? (
              <span className="flex items-center gap-0.5 text-ink-400">
                <Check size={11} aria-hidden /> Set
              </span>
            ) : isNew ? (
              <span className="sr-only">Ikke åbnet endnu</span>
            ) : null}
          </span>
        </div>
      </div>
    </button>
  );
}

export function LockedCard({ label }: { label: string }) {
  return (
    <div className="flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-ink-700 bg-ink-900/50 p-4 text-center">
      <Lock size={16} className="text-ink-400" />
      <div className="text-xs text-ink-400">{label}</div>
    </div>
  );
}
