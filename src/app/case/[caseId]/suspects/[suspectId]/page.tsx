"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertTriangle, ChevronLeft, MessagesSquare, Search } from "lucide-react";
import { useActiveCase } from "@/lib/game/useActiveCase";
import { isMet } from "@/lib/game/conditions";
import { interrogationStatus } from "@/lib/game/progression";
import { ItemCard, LockedCard } from "@/components/case/ItemCard";
import { Portrait } from "@/components/visuals/Portrait";
import { Badge, ButtonLink, EmptyState, PageHeader, Panel, PanelHeader } from "@/components/ui/primitives";

export default function SuspectProfilePage() {
  const { suspectId } = useParams<{ suspectId: string }>();
  const { data, flags, progress, ui, setNote } = useActiveCase();
  const s = data.suspects.find((x) => x.id === suspectId);
  const base = `/case/${data.meta.id}`;
  if (!s) return <EmptyState title="Personen findes ikke i sagen." />;

  const inter = data.interrogations.find((i) => i.suspectId === s.id)!;
  const st = interrogationStatus(inter, flags, new Set(progress.askedQuestions));
  const findings = s.findings.filter((f) => isMet(f, flags));
  const contradictions = s.contradictions.filter((f) => isMet(f, flags));
  const linked = s.linkedItems.map((id) => data.items.find((i) => i.id === id)!);
  const noteKey = `suspect:${s.id}`;

  return (
    <>
      <Link href={`${base}/suspects`} className="mb-4 inline-flex items-center gap-1 text-xs text-ink-400 hover:text-ink-200">
        <ChevronLeft size={14} /> Alle mistænkte
      </Link>
      <PageHeader
        eyebrow={`Person af interesse · ${s.role}`}
        title={s.name}
        description={s.relation}
        actions={
          <ButtonLink variant="primary" href={`${base}/interrogations/${s.id}`}>
            <MessagesSquare size={15} /> {st.asked === 0 ? "Start afhøring" : "Fortsæt afhøring"}
          </ButtonLink>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <div className="space-y-4">
          <Panel className="overflow-hidden">
            <Portrait id={s.portrait} />
            <dl className="divide-y divide-ink-800 border-t border-ink-700 text-sm">
              <div className="px-4 py-2.5">
                <dt className="text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">Alder</dt>
                <dd className="mt-0.5 text-ink-100">{s.age} år</dd>
              </div>
              {s.personal.map(([k, v]) => (
                <div key={k} className="px-4 py-2.5">
                  <dt className="text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">{k}</dt>
                  <dd className="mt-0.5 text-ink-100">{v}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel className="p-4">
            <div className="mb-2 flex items-center justify-between text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">
              Afhøringsstatus
              <Badge tone={st.label === "Nye spørgsmål" ? "red" : st.label === "Ikke påbegyndt" ? "outline" : "neutral"}>{st.label}</Badge>
            </div>
            <div className="text-sm text-ink-300">
              {st.asked} af {st.available} tilgængelige spørgsmål stillet.
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="p-4">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Muligt motiv</div>
              <p className="mt-2 text-sm leading-relaxed text-ink-100">{s.motive}</p>
            </Panel>
            <Panel className="p-4">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Forklaret alibi</div>
              <p className="mt-2 text-sm leading-relaxed text-ink-100">{s.statedAlibi}</p>
            </Panel>
          </div>

          <Panel>
            <PanelHeader title="Baggrund" />
            <div className="space-y-3 p-4 text-sm leading-relaxed text-ink-200">
              {s.background.map((b) => (
                <p key={b}>{b}</p>
              ))}
            </div>
          </Panel>

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel>
              <PanelHeader title="Efterforskningsfund" icon={<Search size={13} />} meta={findings.length} />
              {findings.length === 0 ? (
                <p className="p-4 text-sm text-ink-400">Ingen fund endnu. Gennemgå materiale og afhør personen.</p>
              ) : (
                <ul className="divide-y divide-ink-800">
                  {findings.map((f) => (
                    <li key={f.text} className="animate-fade-in px-4 py-3 text-sm text-ink-200">
                      {f.text}
                      {f.sources && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {f.sources
                            .filter((id) => progress.discovered.includes(id))
                            .map((id) => (
                              <button key={id} onClick={() => ui.openItem(id)} className="font-mono text-[10.5px] text-signal-400 hover:underline">
                                {data.items.find((i) => i.id === id)?.code}
                              </button>
                            ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <Panel className={contradictions.length ? "border-signal-700/60" : ""}>
              <PanelHeader title="Modsigelser" icon={<AlertTriangle size={13} className="text-signal-400" />} meta={contradictions.length} />
              {contradictions.length === 0 ? (
                <p className="p-4 text-sm text-ink-400">Ingen modsigelser afdækket endnu.</p>
              ) : (
                <ul className="divide-y divide-ink-800">
                  {contradictions.map((f) => (
                    <li key={f.text} className="animate-fade-in px-4 py-3 text-sm text-ink-100">
                      <span className="mr-1.5 text-signal-400">⚠</span>
                      {f.text}
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          <Panel>
            <PanelHeader title="Tilknyttede beviser" />
            <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
              {linked.map((item) =>
                progress.discovered.includes(item.id) ? (
                  <ItemCard key={item.id} item={item} compact isNew={!progress.viewed.includes(item.id)} relevant={progress.relevant.includes(item.id)} onOpen={() => ui.openItem(item.id)} />
                ) : (
                  <LockedCard key={item.id} label="Endnu ikke fremskaffet" />
                ),
              )}
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Mine noter om personen" />
            <div className="p-4">
              <textarea
                defaultValue={progress.notes[noteKey] ?? ""}
                onBlur={(e) => setNote(noteKey, e.target.value)}
                rows={4}
                placeholder="Indtryk, mistanker, ting der skal undersøges …"
                className="focus-ring w-full rounded border border-ink-600 bg-ink-900 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-400"
              />
              <div className="mt-1 text-[11px] text-ink-400">Gemmes, når feltet forlades.</div>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
