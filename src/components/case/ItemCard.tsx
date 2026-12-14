"use client";

import { Bookmark, FileText, Fingerprint, Lock, MessageSquare, Phone, Receipt, ScanEye, StickyNote, Video } from "lucide-react";
import type { CaseItem, EvidenceCategory } from "@/types/case";
import { Scene } from "@/components/visuals/Scene";
import { Badge, cx } from "@/components/ui/primitives";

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
  return (
    <button
      onClick={onOpen}
      className="focus-ring group flex flex-col overflow-hidden rounded-md border border-ink-700 bg-ink-850 text-left transition-all hover:-translate-y-0.5 hover:border-ink-500 hover:bg-ink-800"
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
          <div className="absolute top-2 left-2 flex gap-1">
            <span className="rounded-[3px] bg-black/75 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink-50">{item.code}</span>
            {isNew && <Badge tone="red" className="bg-signal-600 text-white">Ny</Badge>}
          </div>
          <div className="absolute top-2 right-2 flex gap-1 text-ink-50">
            {relevant && <Bookmark size={15} className="fill-signal-500 text-signal-500" />}
            {hasNote && <StickyNote size={15} className="text-amber-cf" />}
          </div>
        </div>
      )}
      <div className="flex flex-1 flex-col gap-1.5 p-3.5">
        <div className="flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
          <Icon size={12} />
          {item.category}
          {compact && <span className="ml-auto font-mono text-signal-400">{item.code}</span>}
        </div>
        <div className="text-sm font-medium leading-snug text-ink-50">{item.title}</div>
        <div className="line-clamp-2 text-xs leading-relaxed text-ink-400">{item.summary}</div>
        <div className="mt-auto pt-1 font-mono text-[10.5px] text-ink-400">{item.datetime}</div>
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
