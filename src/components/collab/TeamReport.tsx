"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Clock, Crown, Send, Vote, Users } from "lucide-react";
import { useRoom } from "@/lib/collab/RoomProvider";
import { majority, useLeader, useVotes } from "@/lib/collab/team";
import type { TeamReportData, VoteData } from "@/lib/collab/types";
import { useCase } from "@/lib/game/store";
import { scoreReport } from "@/lib/game/scoring";
import type { SubmittedReport } from "@/types/progress";
import type { CaseData } from "@/types/case";
import { Button, Panel, PanelHeader, cx } from "@/components/ui/primitives";

/** When the leader hands in the team report, every member's case closes with that report. */
export function TeamReportSync({ caseId }: { caseId: string }) {
  const room = useRoom();
  const { data, progress, ready, submit, logActivity } = useCase(caseId);
  const rec = room.records.get("teamReport:final");
  const busy = useRef(false);

  useEffect(() => {
    if (!room.shared || !ready || !data || !rec || rec.deleted || progress.report || busy.current) return;
    const team = rec.data as TeamReportData;
    // A player who restarted the case after the team report keeps playing their new round.
    if (progress.startedAt && team.report.submittedAt < progress.startedAt) return;
    busy.current = true;
    data
      .loadSolution()
      .then((solution) => {
        submit(team.report, scoreReport(data, solution, team.report, progress), true);
        logActivity({ type: "report", text: `Holdets slutrapport afleveret af ${team.submittedBy}` });
      })
      .finally(() => {
        busy.current = false;
      });
  }, [room.shared, ready, data, rec, progress, submit, logActivity]);

  return null;
}

export function useTeamReport() {
  const room = useRoom();
  const rec = room.records.get("teamReport:final");
  return rec && !rec.deleted ? (rec.data as TeamReportData) : null;
}

export interface ReportDraft {
  culprit: string;
  motive: string;
  method: string;
  decisive: string;
  supporting: string[];
  answers: Record<string, string>;
}

/**
 * Team version of the report sidebar: everybody votes with their own draft,
 * the leader sees the tally and hands in one report for the whole team.
 */
export function TeamVotePanel({
  data,
  draft,
  narrative,
  onApply,
}: {
  data: CaseData;
  draft: ReportDraft;
  narrative: string;
  onApply: (d: ReportDraft) => void;
}) {
  const room = useRoom();
  const lead = useLeader();
  const { votes, mine, cast, withdraw } = useVotes();
  const [confirming, setConfirming] = useState(false);
  const [justVoted, setJustVoted] = useState(false);

  const culpritTally = majority(votes.map((v) => v.data.culpritId));
  const top = {
    culprit: culpritTally.value ?? "",
    motive: majority(votes.map((v) => v.data.motiveId)).value ?? "",
    method: majority(votes.map((v) => v.data.methodId)).value ?? "",
    decisive: majority(votes.map((v) => v.data.decisiveItemId)).value ?? "",
    // Supporting evidence: the items most voters cited, up to the case maximum.
    answers: Object.fromEntries(
      (data.report.questions ?? []).flatMap((q) => {
        const v = majority(votes.map((x) => x.data.answers?.[q.id])).value;
        return v ? [[q.id, v]] : [];
      }),
    ) as Record<string, string>,
    supporting: (() => {
      const c = new Map<string, number>();
      votes.forEach((v) => v.data.supportingItemIds?.forEach((id) => c.set(id, (c.get(id) ?? 0) + 1)));
      return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, data.report.maxSupportingEvidence).map(([id]) => id);
    })(),
  };

  const vote: VoteData = {
    culpritId: draft.culprit,
    motiveId: draft.motive || undefined,
    methodId: draft.method || undefined,
    decisiveItemId: draft.decisive || undefined,
    supportingItemIds: draft.supporting,
    ...(Object.keys(draft.answers).length ? { answers: draft.answers } : {}),
  };
  const voteChanged =
    !!mine &&
    (mine.data.culpritId !== vote.culpritId ||
      mine.data.motiveId !== vote.motiveId ||
      mine.data.methodId !== vote.methodId ||
      mine.data.decisiveItemId !== vote.decisiveItemId ||
      (mine.data.supportingItemIds ?? []).join() !== draft.supporting.join() ||
      JSON.stringify(mine.data.answers ?? {}) !== JSON.stringify(draft.answers));

  const complete =
    draft.culprit &&
    draft.motive &&
    draft.method &&
    (data.report.questions ?? []).every((q) => draft.answers[q.id]) &&
    draft.decisive &&
    draft.supporting.length > 0;
  const onlineIds = new Set([room.me.id, ...room.peers.map((p) => p.id)]);
  const onlineVoted = votes.filter((v) => onlineIds.has(v.author)).length;
  // Everybody who is online must have voted before the leader can hand in – otherwise a vote that
  // is still syncing (or not yet cast) would be left out of the team report.
  const voterIds = new Set(votes.map((v) => v.author));
  const waitingFor = [
    ...(voterIds.has(room.me.id) ? [] : ["dig"]),
    ...room.peers.filter((p) => !voterIds.has(p.id)).map((p) => p.name),
  ];
  const allVoted = waitingFor.length === 0;
  const name = (id: string) => data.suspects.find((s) => s.id === id)?.name ?? id;

  const submitTeam = () => {
    const report: SubmittedReport = {
      culpritId: draft.culprit,
      motiveId: draft.motive,
      methodId: draft.method,
      decisiveItemId: draft.decisive,
      supportingItemIds: draft.supporting,
      ...(Object.keys(draft.answers).length ? { answers: draft.answers } : {}),
      narrative,
      submittedAt: new Date().toISOString(),
    };
    room.upsert<TeamReportData>("teamReport", "final", { report, submittedBy: room.me.name, votes: votes.length });
  };

  const questions = data.report.questions ?? [];
  const missing = [
    !draft.culprit && "gerningsperson",
    !draft.motive && "motiv",
    !draft.method && "fremgangsmåde",
    ...questions.filter((q) => !draft.answers[q.id]).map((q) => q.short.toLowerCase()),
    !draft.decisive && "afgørende bevis",
    draft.supporting.length === 0 && "øvrige beviser",
  ].filter(Boolean) as string[];

  // Everyone in the room right now, with their vote status – the leader needs to see who is missing.
  const members = [
    { id: room.me.id, label: "Dig" },
    ...room.peers.map((p) => ({ id: p.id, label: p.name })),
  ].map((m) => ({ ...m, voted: voterIds.has(m.id), leader: lead.leader?.investigatorId === m.id }));
  const myStep = !mine ? 1 : !lead.isLeader ? 2 : 3;

  return (
    <Panel data-testid="team-vote">
      <PanelHeader title="Holdets afstemning" icon={<Users size={13} />} meta={`${votes.length} stemme${votes.length === 1 ? "" : "r"}`} />
      <div className="space-y-4 p-4 text-sm">
        <ol className="space-y-1.5 text-xs" aria-label="Sådan afleverer holdet">
          {[
            "Udfyld rapporten med dit eget bud.",
            "Afgiv din stemme.",
            lead.isLeader ? "Du er leder: Udfyld med flertallet, ret til, og indsend." : "Lederen indsender én rapport for hele holdet.",
          ].map((t, i) => (
            <li key={t} className={cx("flex items-start gap-2", i + 1 === myStep ? "text-ink-100" : "text-ink-400")}>
              <span
                className={cx(
                  "grid h-4 w-4 shrink-0 place-items-center rounded-full font-mono text-[10px]",
                  i + 1 < myStep ? "bg-ok/20 text-ok" : i + 1 === myStep ? "bg-signal-600 text-white" : "bg-ink-750 text-ink-400",
                )}
              >
                {i + 1 < myStep ? <Check size={10} /> : i + 1}
              </span>
              {t}
            </li>
          ))}
        </ol>

        <div>
          <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">
            Hvem har stemt
            <span className="font-normal tracking-normal normal-case">
              {onlineVoted}/{onlineIds.size} online
            </span>
          </div>
          <ul className="flex flex-wrap gap-1.5" data-testid="voter-status">
            {members.map((m) => (
              <li
                key={m.id}
                className={cx(
                  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px]",
                  m.voted ? "border-ok/40 bg-ok/10 text-ok" : "border-ink-600 text-ink-300",
                )}
              >
                {m.voted ? <Check size={11} aria-label="har stemt" /> : <Clock size={11} aria-label="mangler at stemme" />}
                {m.label}
                {m.leader && <Crown size={11} className="text-amber-cf" aria-label="leder" />}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <div className="mb-1.5 text-[10px] font-semibold tracking-[0.14em] text-ink-400 uppercase">Stemmer på gerningsperson</div>
          {votes.length === 0 ? (
            <p className="text-xs text-ink-400">Ingen har stemt endnu.</p>
          ) : (
            <ul className="space-y-1.5" data-testid="vote-tally">
              {data.suspects
                .map((s) => ({ s, voters: votes.filter((v) => v.data.culpritId === s.id) }))
                .filter((x) => x.voters.length > 0)
                .sort((a, b) => b.voters.length - a.voters.length)
                .map(({ s, voters }) => (
                  <li key={s.id}>
                    <div className="flex items-center justify-between text-[13px] text-ink-100">
                      {s.name}
                      <span className="font-mono text-xs text-ink-300">{voters.length}</span>
                    </div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-ink-800">
                      <div className="h-full bg-signal-500" style={{ width: `${(voters.length / votes.length) * 100}%` }} />
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-ink-400">{voters.map((v) => (v.author === room.me.id ? "dig" : v.authorName)).join(", ")}</div>
                  </li>
                ))}
            </ul>
          )}
        </div>

        <div className="space-y-2">
          <Button
            className="min-h-11 w-full"
            variant={mine && !voteChanged ? "secondary" : "primary"}
            disabled={!draft.culprit || (!!mine && !voteChanged)}
            onClick={() => {
              cast(vote);
              setJustVoted(true);
              setTimeout(() => setJustVoted(false), 1600);
            }}
            data-testid="cast-vote"
          >
            <Vote size={15} /> {justVoted ? "Stemme afgivet" : mine ? (voteChanged ? "Opdatér min stemme" : "Du har stemt") : "Afgiv stemme"}
          </Button>
          {!draft.culprit && <p className="text-[11px] text-ink-400">Vælg mindst en gerningsperson (punkt 1) for at stemme.</p>}
          {mine && voteChanged && <p className="text-[11px] text-amber-cf">Du har ændret rapporten siden din stemme. Opdatér den, så holdet ser dit nye bud.</p>}
          {mine && (
            <button onClick={withdraw} className="focus-ring min-h-9 w-full rounded text-center text-[11px] text-ink-400 hover:text-ink-300">
              Træk min stemme tilbage
            </button>
          )}
          {votes.length > 0 && (
            <Button variant="ghost" className="min-h-10 w-full border-ink-700 text-xs" onClick={() => onApply(top)} data-testid="apply-majority">
              Udfyld med holdets flertal
            </Button>
          )}
        </div>

        <div className="border-t border-ink-700 pt-4">
          {lead.isLeader ? (
            !confirming ? (
              <Button variant="primary" className="min-h-11 w-full" disabled={!complete || !allVoted} onClick={() => setConfirming(true)} data-testid="submit-team">
                <Crown size={15} /> Indsend holdets rapport
              </Button>
            ) : (
              <div className="space-y-2 rounded-md border border-amber-cf/40 bg-amber-cf/5 p-3 animate-fade-in" role="alertdialog" aria-label="Bekræft holdets rapport">
                <p className="text-sm font-semibold text-ink-50">Indsend for hele holdet?</p>
                {top.culprit && draft.culprit !== top.culprit && (
                  <p className="text-xs text-signal-300">Rapporten peger på {name(draft.culprit)}, men flertallet stemte på {name(top.culprit)}.</p>
                )}
                <p className="text-xs text-amber-cf">Sagen lukkes for alle på holdet, og rapporten kan ikke ændres bagefter.</p>
                <div className="flex gap-2">
                  <Button variant="primary" className="min-h-11 flex-1" disabled={!allVoted} onClick={submitTeam} data-testid="confirm-team">
                    <Send size={14} /> Ja, indsend
                  </Button>
                  <Button variant="ghost" className="min-h-11" onClick={() => setConfirming(false)}>
                    Annullér
                  </Button>
                </div>
              </div>
            )
          ) : (
            <p className={cx("flex items-start gap-2 text-xs", lead.leader ? "text-ink-400" : "text-amber-cf")}>
              <Crown size={13} className="mt-0.5 shrink-0" />
              {lead.leader
                ? `${lead.leader.name} er leder og indsender rapporten for holdet. Du skal bare stemme.`
                : "Holdet har ingen leder. Åbn Hold i topbjælken for at blive leder."}
            </p>
          )}
          {lead.isLeader && !complete && (
            <p className="mt-2 text-[11px] text-ink-300">
              Mangler i rapporten: <span className="text-amber-cf">{missing.join(", ")}</span>. Tryk evt. “Udfyld med holdets flertal”.
            </p>
          )}
          {lead.isLeader && !allVoted && (
            <p className="mt-2 text-[11px] text-amber-cf" data-testid="waiting-votes">
              Venter på stemme fra {waitingFor.join(", ")}. Alle online skal stemme, før rapporten kan indsendes.
            </p>
          )}
        </div>
      </div>
    </Panel>
  );
}
