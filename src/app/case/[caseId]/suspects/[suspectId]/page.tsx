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
          {/* Phones: small portrait beside the facts, so motive/alibi are not pushed far down */}
          <Panel className="grid grid-cols-[112px_1fr] overflow-hidden sm:grid-cols-[180px_1fr] lg:block">
            <div className="border-r border-ink-700 lg:border-r-0">
              <Portrait id={s.portrait} />
            </div>
            <dl className="divide-y divide-ink-800 text-sm lg:border-t lg:border-ink-700">
              <div className="px-3 py-2 sm:px-4 sm:py-2.5">
                <dt className="text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">Alder</dt>
                <dd className="mt-0.5 text-ink-100">{s.age} år</dd>
              </div>
              {s.personal.map(([k, v]) => (
                <div key={k} className="px-3 py-2 sm:px-4 sm:py-2.5">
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
              {st.asked} af {st.available} mulige spørgsmål stillet.
              {st.available > st.asked && <span className="text-ink-100"> {st.available - st.asked} venter på dig.</span>}
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Panel className="p-4">
              <div className="text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">Muligt motiv</div>
              <p className="mt-2 text-sm leading-relaxed text-ink-100">{s.motive}</p>
            </Panel>
            <Panel className={contradictions.length ? "border-signal-700/60 p-4" : "p-4"}>
              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold tracking-[0.16em] text-ink-400 uppercase">
                Forklaret alibi
                {contradictions.length > 0 ? (
                  <Badge tone="red">
                    <AlertTriangle size={11} /> {contradictions.length} modsigelse{contradictions.length > 1 ? "r" : ""}
                  </Badge>
                ) : (
                  <Badge tone="outline">Ikke modsagt endnu</Badge>
                )}
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink-100">{s.statedAlibi}</p>
            </Panel>
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel>
              <PanelHeader title="Efterforskningsfund" icon={<Search size={13} />} meta={findings.length} />
              {findings.length === 0 ? (
                <p className="p-4 text-sm text-ink-400">Ingen fund endnu. De dukker op her, når du åbner materiale og afhører personen.</p>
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
                              <button key={id} onClick={() => ui.openItem(id)} className="focus-ring rounded-[3px] bg-ink-750 px-1.5 py-0.5 font-mono text-[11px] text-signal-300 hover:bg-ink-700">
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
                <p className="p-4 text-sm text-ink-400">Ingen modsigelser endnu. Når noget i materialet strider mod forklaringen, kommer det her.</p>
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
            <PanelHeader title="Baggrund" />
            <div className="space-y-3 p-4 text-sm leading-relaxed text-ink-200">
              {s.background.map((b) => (
                <p key={b}>{b}</p>
              ))}
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Tilknyttede beviser" meta={`${linked.filter((i) => progress.discovered.includes(i.id)).length} af ${linked.length} fremskaffet`} />
            <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3">
              {linked.map((item) =>
                progress.discovered.includes(item.id) ? (
                  <ItemCard key={item.id} item={item} compact isNew={!progress.viewed.includes(item.id)} relevant={progress.relevant.includes(item.id)} hasNote={!!progress.notes[item.id]} onOpen={() => ui.openItem(item.id)} />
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
                key={noteKey}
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
