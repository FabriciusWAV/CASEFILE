"use client";

import type { CaseItem, DocBlock } from "@/types/case";
import { Scene } from "@/components/visuals/Scene";
import { cx } from "@/components/ui/primitives";
import { ScrollTable } from "@/components/ui/ScrollTable";
import { PhoneView, Transcript, VideoClip } from "./Phone";

/** Renders the "original" of a case item: paper documents, photos, phones, receipts, charts. */
export function DocumentRenderer({ item, police }: { item: CaseItem; police: string }) {
  return (
    <div className="space-y-5">
      {groupBlocks(item.content).map((group, gi) =>
        group.paper ? (
          <div key={gi} className="paper relative rounded-[2px] px-6 py-6 md:px-10 md:py-8">
            <div className="mb-5 flex items-center justify-between border-b border-paper-line pb-2 font-mono text-[10px] tracking-wider text-paper-ink/60 uppercase">
              <span>{police}</span>
              <span>{item.code}</span>
            </div>
            <div className="space-y-4">
              {group.blocks.map((b, i) => (
                <Block key={i} block={b} paper />
              ))}
            </div>
            {item.classification && (
              <div className="pointer-events-none absolute top-6 right-8 rotate-[8deg] rounded-sm border-2 border-signal-600/60 px-2 py-0.5 font-mono text-[11px] font-bold tracking-[0.2em] text-signal-600/70 uppercase">
                {item.classification}
              </div>
            )}
          </div>
        ) : (
          <div key={gi} className="space-y-5">
            {group.blocks.map((b, i) => (
              <Block key={i} block={b} />
            ))}
          </div>
        ),
      )}
    </div>
  );
}

function groupBlocks(blocks: DocBlock[]) {
  const groups: { paper: boolean; blocks: DocBlock[] }[] = [];
  for (const b of blocks) {
    const paper = !(b.type === "image" || b.type === "sms" || b.type === "chart" || b.type === "receipt" || b.type === "email" || b.type === "phone" || b.type === "video");
    const last = groups[groups.length - 1];
    if (last && last.paper === paper) last.blocks.push(b);
    else groups.push({ paper, blocks: [b] });
  }
  return groups;
}

function Block({ block: b, paper }: { block: DocBlock; paper?: boolean }) {
  switch (b.type) {
    case "heading":
      return <h3 className={cx("font-semibold tracking-tight", paper ? "text-[15px] uppercase tracking-wide" : "text-ink-50")}>{b.text}</h3>;
    case "paragraph":
      return <p className="text-[14px] leading-relaxed">{b.text}</p>;
    case "fields":
      return (
        <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-[13.5px] sm:grid-cols-[minmax(140px,max-content)_1fr]">
          {b.rows.map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="font-mono text-[11px] tracking-wide uppercase opacity-60 sm:pt-0.5">{k}</dt>
              <dd className="font-medium">{v}</dd>
            </div>
          ))}
        </dl>
      );
    case "table":
      return (
        <div>
          {b.caption && <div className="mb-1.5 font-mono text-[11px] tracking-wide uppercase opacity-60">{b.caption}</div>}
          <ScrollTable label={b.caption ?? "Tabel"} fadeFrom={paper ? "from-paper" : "from-ink-950"}>
            <table className="w-full border-collapse font-mono text-[12.5px]">
              <thead>
                <tr>
                  {b.columns.map((c) => (
                    <th key={c} className="border-b-2 border-paper-ink/40 px-2 py-1.5 text-left text-[10.5px] tracking-wider uppercase">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, i) => (
                  <tr key={i} className={cx("border-b border-paper-line", b.emphasis?.includes(i) && "bg-paper-ink/[0.07] font-semibold")}>
                    {r.map((c, j) => (
                      <td key={j} className="px-2 py-1.5 align-top whitespace-nowrap">
                        {c}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </ScrollTable>
        </div>
      );
    case "quote":
      return (
        <blockquote className="border-l-2 border-paper-ink/40 pl-4">
          <p className="font-serif text-[14.5px] leading-relaxed italic">“{b.text}”</p>
          {b.by && <footer className="mt-1.5 font-mono text-[11px] opacity-60">— {b.by}</footer>}
        </blockquote>
      );
    case "list":
      return (
        <ul className="list-disc space-y-1.5 pl-5 text-[14px] leading-relaxed marker:opacity-50">
          {b.items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      );
    case "signature":
      return (
        <div className="pt-4">
          <div className="font-serif text-xl italic opacity-80" style={{ fontFamily: "'Segoe Script', 'Brush Script MT', cursive" }}>
            {b.name}
          </div>
          <div className="mt-1 w-56 border-t border-paper-ink/40 pt-1 font-mono text-[10.5px] tracking-wide uppercase opacity-60">
            {b.role}
            {b.date && ` · ${b.date}`}
          </div>
        </div>
      );
    case "redacted":
      return <span className="inline-block bg-paper-ink px-2 text-transparent select-none">{b.label}</span>;
    case "image":
      return (
        <figure className="overflow-hidden rounded-[3px] border border-ink-700 bg-black">
          <div className="relative">
            <Scene id={b.scene} />
            {b.stamp && (
              <div className="absolute bottom-2 left-2 rounded-[2px] bg-black/70 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-amber-cf">
                {b.stamp}
              </div>
            )}
          </div>
          {b.caption && <figcaption className="border-t border-ink-700 bg-ink-900 px-3 py-2 text-xs text-ink-300">{b.caption}</figcaption>}
        </figure>
      );
    case "video":
      return (
        <figure className="overflow-hidden rounded-[3px] border border-ink-700 bg-black">
          <VideoClip video={b.video} poster={b.poster} stamp={b.stamp} />
          {b.caption && <figcaption className="border-t border-ink-700 bg-ink-900 px-3 py-2 text-xs text-ink-300">{b.caption}</figcaption>}
          {b.transcript && <Transcript lines={b.transcript} />}
        </figure>
      );
    case "phone":
      return <PhoneView block={b} />;
    case "email":
      return (
        <div className="overflow-hidden rounded-md border border-ink-600 bg-[#f7f7f5] text-[#1d1d1f] shadow-xl">
          <div className="border-b border-black/10 bg-[#ececea] px-5 py-3">
            <div className="text-[15px] font-semibold">{b.subject}</div>
            <div className="mt-2 grid grid-cols-[56px_1fr] gap-y-0.5 text-[12.5px]">
              <span className="text-black/50">Fra</span>
              <span>{b.from}</span>
              <span className="text-black/50">Til</span>
              <span>{b.to}</span>
              {b.cc && (
                <>
                  <span className="text-black/50">Cc</span>
                  <span>{b.cc}</span>
                </>
              )}
              <span className="text-black/50">Dato</span>
              <span>{b.date}</span>
            </div>
          </div>
          <div className="space-y-3 px-5 py-4 text-[14px] leading-relaxed">
            {b.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          {b.meta && (
            <div className="border-t border-black/10 bg-[#1b1d21] px-5 py-3 font-mono text-[11.5px] text-[#9fe3b0]">
              <div className="mb-1 text-[10px] tracking-widest text-white/40 uppercase">Serverlog</div>
              {b.meta.map((m) => (
                <div key={m}>› {m}</div>
              ))}
            </div>
          )}
        </div>
      );
    case "sms":
      return (
        <div className="mx-auto max-w-sm overflow-hidden rounded-[28px] border-[6px] border-ink-700 bg-black shadow-2xl">
          <div className="border-b border-white/10 bg-[#111] px-4 py-3 text-center">
            <div className="text-[10px] tracking-widest text-white/40 uppercase">{b.device}</div>
            <div className="mt-0.5 text-sm font-semibold text-white">{b.contact}</div>
          </div>
          <div className="space-y-2.5 px-3 py-4">
            {b.messages.map((m, i) => (
              <div key={i} className={cx("flex flex-col", m.dir === "out" ? "items-end" : "items-start")}>
                <div className="mb-0.5 px-1 text-[10px] text-white/35">{m.time}</div>
                <div
                  className={cx(
                    "max-w-[85%] rounded-2xl px-3.5 py-2 text-[13.5px] leading-snug",
                    m.dir === "out" ? "rounded-br-md bg-[#2f6fdf] text-white" : "rounded-bl-md bg-[#2a2a2c] text-white/90",
                  )}
                >
                  {m.text}
                </div>
                {m.status && <div className="mt-0.5 px-1 text-[10px] text-white/35">{m.status}</div>}
              </div>
            ))}
          </div>
        </div>
      );
    case "receipt":
      return (
        <div className="mx-auto max-w-xs bg-[#f4f1ea] px-5 py-5 font-mono text-[12px] text-[#222] shadow-xl [clip-path:polygon(0_0,100%_0,100%_97%,95%_100%,90%_97%,85%_100%,80%_97%,75%_100%,70%_97%,65%_100%,60%_97%,55%_100%,50%_97%,45%_100%,40%_97%,35%_100%,30%_97%,25%_100%,20%_97%,15%_100%,10%_97%,5%_100%,0_97%)]">
          <div className="text-center text-[13px] font-bold tracking-widest">{b.merchant}</div>
          {b.sub?.map((s) => (
            <div key={s} className="text-center text-[11px] opacity-70">
              {s}
            </div>
          ))}
          <div className="my-3 border-t border-dashed border-black/40" />
          {b.lines.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 py-0.5">
              <span className="opacity-70">{k}</span>
              <span className="text-right">{v}</span>
            </div>
          ))}
          {b.total && (
            <>
              <div className="my-3 border-t border-dashed border-black/40" />
              <div className="flex justify-between font-bold">
                <span>{b.total[0]}</span>
                <span>{b.total[1]}</span>
              </div>
            </>
          )}
          {b.footer?.map((f) => (
            <div key={f} className="mt-2 text-center text-[10.5px] opacity-60">
              {f}
            </div>
          ))}
        </div>
      );
    case "chart":
      return <HeartChart block={b} />;
  }
}

function HeartChart({ block }: { block: Extract<DocBlock, { type: "chart" }> }) {
  const W = 760;
  const H = 260;
  const pad = { l: 44, r: 16, t: 20, b: 34 };
  const toMin = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const t0 = toMin(block.points[0].t);
  const t1 = toMin(block.points[block.points.length - 1].t);
  const vmax = 160;
  const vmin = 40;
  const x = (t: string) => pad.l + ((toMin(t) - t0) / (t1 - t0)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - vmin) / (vmax - vmin)) * (H - pad.t - pad.b);
  const valid = block.points.filter((p) => p.v !== null) as { t: string; v: number }[];
  const path = valid.map((p, i) => `${i ? "L" : "M"}${x(p.t).toFixed(1)} ${y(p.v).toFixed(1)}`).join(" ");
  const firstNull = block.points.find((p) => p.v === null);
  const ticks = block.points.filter((p) => toMin(p.t) % 15 === 0);
  return (
    <div className="rounded-md border border-ink-700 bg-ink-900 p-4">
      <div className="mb-2 flex items-center justify-between">
        <div className="text-xs font-semibold tracking-wider text-ink-200 uppercase">{block.title}</div>
        <div className="font-mono text-[10px] text-ink-400">{block.unit}</div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
        {[60, 80, 100, 120, 140].map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#252a31" />
            <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="10" fill="#848c97" fontFamily="monospace">
              {v}
            </text>
          </g>
        ))}
        {ticks.map((p) => (
          <text key={p.t} x={x(p.t)} y={H - 10} textAnchor="middle" fontSize="10" fill="#848c97" fontFamily="monospace">
            {p.t}
          </text>
        ))}
        <path d={path} fill="none" stroke="#e0525a" strokeWidth="2" strokeLinejoin="round" />
        {valid.map((p) => (
          <circle key={p.t} cx={x(p.t)} cy={y(p.v)} r="2.2" fill="#f08a8f" />
        ))}
        {firstNull && (
          <>
            <line x1={x(firstNull.t)} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} stroke="#c8323a" strokeDasharray="4 4" strokeWidth="2" />
            <line x1={x(firstNull.t)} x2={x(firstNull.t)} y1={pad.t} y2={H - pad.b} stroke="#c8323a" strokeOpacity="0.4" />
            <text x={x(firstNull.t) + 6} y={pad.t + 12} fontSize="11" fill="#f08a8f" fontFamily="monospace">
              {firstNull.t} · INTET SIGNAL
            </text>
          </>
        )}
      </svg>
      {block.note && <div className="mt-2 font-mono text-[11px] text-ink-400">{block.note}</div>}
    </div>
  );
}
