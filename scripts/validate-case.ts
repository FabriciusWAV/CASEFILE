/**
 * Consistency checks for case data:
 *  - every referenced id exists
 *  - every item and every interrogation question is reachable by a player
 *  - every key solution item is reachable
 * Run: npm run validate:case
 */
import { CASES } from "../src/data/cases";
import { isMet } from "../src/lib/game/conditions";

let errors = 0;
const fail = (m: string) => {
  errors++;
  console.error("  ✗ " + m);
};

async function main() {
for (const c of CASES) {
  console.log(`\n${c.meta.number} — ${c.meta.title}`);
  const itemIds = new Set(c.items.map((i) => i.id));
  const suspectIds = new Set(c.suspects.map((s) => s.id));
  const qIds = new Set(c.interrogations.flatMap((i) => i.questions.map((q) => q.id)));
  const codes = new Set<string>();
  for (const i of c.items) {
    if (codes.has(i.code)) fail(`duplicate code ${i.code}`);
    codes.add(i.code);
    i.linkedSuspects.forEach((s) => suspectIds.has(s) || fail(`${i.id}: unknown suspect ${s}`));
  }
  const checkItem = (ctx: string, id: string) => itemIds.has(id) || fail(`${ctx}: unknown item ${id}`);
  c.suspects.forEach((s) => {
    s.linkedItems.forEach((id) => checkItem(s.id, id));
    [...s.findings, ...s.contradictions].forEach((f) => f.sources?.forEach((id) => checkItem(s.id, id)));
  });
  c.victim.linkedItems.forEach((id) => checkItem("victim", id));
  c.scene.zones.forEach((z) => z.items.forEach((id) => checkItem(`zone ${z.id}`, id)));
  c.timeline.forEach((t) => t.sources.forEach((id) => checkItem(t.id, id)));

  // Flag references must be producible
  const producible = new Set<string>();
  c.items.forEach((i) => producible.add(`viewed:${i.id}`));
  // Finds inside a searchable phone: set when the player opens the thread, photo or app.
  const phoneFlags = (i: (typeof c.items)[number]) =>
    i.content.flatMap((b) =>
      b.type === "phone"
        ? [...(b.apps.messages ?? []).map((t) => t.flag), ...(b.apps.photos ?? []).map((m) => m.flag), b.apps.health?.flag, ...(b.apps.notes ?? []).map((n) => n.flag)].filter((f): f is string => Boolean(f))
        : [],
    );
  c.items.forEach((i) => phoneFlags(i).forEach((f) => producible.add(f)));
  c.interrogations.forEach((i) => i.questions.forEach((q) => { producible.add(`asked:${q.id}`); q.setsFlags?.forEach((f) => producible.add(f)); }));
  const checkCond = (ctx: string, cond: { requires?: string[]; requiresAny?: string[] }) =>
    [...(cond.requires ?? []), ...(cond.requiresAny ?? [])].forEach((f) => producible.has(f) || fail(`${ctx}: flag "${f}" can never be set`));
  c.items.forEach((i) => checkCond(i.id, i));
  c.interrogations.forEach((i) => i.questions.forEach((q) => checkCond(q.id, q)));
  c.timeline.forEach((t) => checkCond(t.id, t));
  c.suspects.forEach((s) => [...s.findings, ...s.contradictions].forEach((f, n) => checkCond(`${s.id} fact ${n}`, f)));
  const hintIds = new Set<string>();
  c.hints.forEach((h) => {
    if (hintIds.has(h.id)) fail(`duplicate hint id ${h.id}`);
    hintIds.add(h.id);
    if (h.when) checkCond(`${h.id} when`, h.when);
    if (h.done) checkCond(`${h.id} done`, h.done);
  });
  if (c.hints.length && c.hints[c.hints.length - 1].done) fail("last hint must have no done condition (it is the fallback)");

  // Greedy player simulation
  const flags = new Set<string>();
  let changed = true;
  let rounds = 0;
  while (changed) {
    changed = false;
    rounds++;
    for (const i of c.items) if (isMet(i, flags) && !flags.has(`viewed:${i.id}`)) { flags.add(`viewed:${i.id}`); phoneFlags(i).forEach((f) => flags.add(f)); changed = true; }
    for (const inter of c.interrogations)
      for (const q of inter.questions)
        if (isMet(q, flags) && !flags.has(`asked:${q.id}`)) { flags.add(`asked:${q.id}`); q.setsFlags?.forEach((f) => flags.add(f)); changed = true; }
  }
  c.items.forEach((i) => flags.has(`viewed:${i.id}`) || fail(`item unreachable: ${i.id}`));
  qIds.forEach((q) => flags.has(`asked:${q}`) || fail(`question unreachable: ${q}`));
  c.hints.forEach((h) => h.done && !isMet(h.done, flags) && fail(`hint can never be solved: ${h.id}`));
  c.timeline.forEach((t) => {
    const vis = t.requires || t.requiresAny ? isMet(t, flags) : t.sources.some((s) => flags.has(`viewed:${s}`));
    if (!vis) fail(`timeline event never visible: ${t.id}`);
  });
  c.suspects.forEach((s) => [...s.findings, ...s.contradictions].forEach((f, n) => isMet(f, flags) || fail(`${s.id} fact ${n} never visible`)));

  // Geography: references, coordinates inside the test area, conditions reachable
  const g = c.geo;
  const [w, s, e, n] = g.area.bounds;
  const inArea = ([lng, lat]: [number, number]) => lng >= w && lng <= e && lat >= s && lat <= n;
  const locIds = new Set(g.locations.map((l) => l.id));
  const tIds = new Set(c.timeline.map((t) => t.id));
  if (!inArea(g.area.crimeScene)) fail("geo: crime scene outside test area");
  if (!g.locations.some((l) => l.kind === "crime-scene")) fail("geo: no crime-scene location");
  g.locations.forEach((l) => {
    if (!inArea(l.position)) fail(`geo ${l.id}: outside test area`);
    l.items.forEach((id) => checkItem(`geo ${l.id}`, id));
    l.surveillance?.forEach((id) => l.items.includes(id) || fail(`geo ${l.id}: surveillance ${id} not in items`));
    l.suspects.forEach((sid) => suspectIds.has(sid) || fail(`geo ${l.id}: unknown suspect ${sid}`));
    l.events.forEach((t) => tIds.has(t) || fail(`geo ${l.id}: unknown event ${t}`));
    checkCond(`geo ${l.id}`, l);
    if (!isMet(l, flags)) fail(`geo ${l.id}: never visible`);
  });
  g.alibis.forEach((a) => {
    if (!suspectIds.has(a.suspectId)) fail(`alibi: unknown suspect ${a.suspectId}`);
    [...a.claims, ...a.observations].forEach((x) => {
      if (!locIds.has(x.locationId)) fail(`alibi ${x.id}: unknown location ${x.locationId}`);
      checkCond(`alibi ${x.id}`, x);
      if (!isMet(x, flags)) fail(`alibi ${x.id}: never visible`);
    });
    a.observations.forEach((o) => o.sources.forEach((id) => checkItem(`alibi ${o.id}`, id)));
  });
  g.travelNotes.forEach((t) => { t.sources.forEach((id) => checkItem(`travel ${t.id}`, id)); checkCond(`travel ${t.id}`, t); });

  const sol = (await c.loadSolution());
  if (!suspectIds.has(sol.culpritId)) fail("solution culprit unknown");
  if (!c.report.motives.some((m) => m.id === sol.motiveId)) fail("solution motive not an option");
  if (!c.report.methods.some((m) => m.id === sol.methodId)) fail("solution method not an option");
  [...sol.keyItemIds, ...sol.decisiveItemIds, ...Object.keys(sol.keyItemNotes)].forEach((id) => checkItem("solution", id));
  sol.keyItemIds.forEach((id) => sol.keyItemNotes[id] || fail(`no key note for ${id}`));
  sol.decisiveItemIds.forEach((id) => sol.keyItemIds.includes(id) || fail(`decisive item ${id} is not a key item`));
  Object.keys(sol.cleared).forEach((id) => suspectIds.has(id) || fail(`cleared: unknown suspect ${id}`));
  c.suspects.forEach((s) => s.id === sol.culpritId || sol.cleared[s.id] || fail(`cleared: no explanation for ${s.id}`));
  // Extra report questions: every question needs a correct answer among its options.
  const qs = c.report.questions ?? [];
  if (new Set(qs.map((q) => q.id)).size !== qs.length) fail("report: duplicate question id");
  qs.forEach((q) => {
    const a = sol.answers?.[q.id];
    if (!a) fail(`report question ${q.id}: no answer in solution`);
    else if (!q.options.some((o) => o.id === a)) fail(`report question ${q.id}: answer "${a}" is not an option`);
  });
  Object.keys(sol.answers ?? {}).forEach((id) => qs.some((q) => q.id === id) || fail(`solution answer for unknown question ${id}`));
  // Every key item must be reachable, and the decisive ones too.
  [...sol.keyItemIds].forEach((id) => flags.has(`viewed:${id}`) || fail(`key item unreachable: ${id}`));

  console.log(`  items ${c.items.length}, questions ${qIds.size}, timeline ${c.timeline.length}, locations ${g.locations.length}, simulation rounds ${rounds}`);
}

// Variety: a new case must not repeat the structure of an existing one. The declared profile is
// compared together with traits read from the data itself, so a profile cannot hide a copy.
console.log("\nSagsprofiler (variation mellem sager)");
const TRAITS = ["initialTheory", "deception", "culpritRelation", "motiveKind", "decisiveKind", "obviousSuspect", "setting"] as const;
const MAX_SHARED = 3;
const norm = (x: string) => x.trim().toLowerCase();
const derived = await Promise.all(
  CASES.map(async (c) => {
    const sol = await c.loadSolution();
    const decisive = new Set(sol.decisiveItemIds.map((id) => c.items.find((i) => i.id === id)?.category));
    return {
      "gerningspersonens rolle": norm(c.suspects.find((s) => s.id === sol.culpritId)?.role ?? ""),
      "kategori af afgørende beviser": [...decisive].sort().join("+"),
      "rapportspørgsmål": (c.report.questions ?? []).map((q) => q.id).sort().join("+") || "ingen",
      "gerningspersonens plads på listen": String(c.suspects.findIndex((s) => s.id === sol.culpritId)),
    } as Record<string, string>;
  }),
);
for (let i = 0; i < CASES.length; i++)
  for (let j = i + 1; j < CASES.length; j++) {
    const a = CASES[i].meta.profile;
    const b = CASES[j].meta.profile;
    const shared: string[] = TRAITS.filter((t) => norm(a[t]) === norm(b[t]));
    for (const k of Object.keys(derived[i])) if (derived[i][k] === derived[j][k]) shared.push(k);
    const line = `  ${CASES[i].meta.number} ↔ ${CASES[j].meta.number}: ${shared.length} fælles træk${shared.length ? ` (${shared.join(", ")})` : ""}`;
    if (shared.length > MAX_SHARED) fail(`${line} – for ens. Skift mindst ${shared.length - MAX_SHARED} af dem.`);
    else console.log(line);
  }
if (errors) { console.error(`\n${errors} problem(s) found.`); process.exit(1); }
console.log("\n✓ All case data consistent and fully reachable.");
}
void main();
