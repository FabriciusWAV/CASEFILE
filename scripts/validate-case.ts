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
  c.interrogations.forEach((i) => i.questions.forEach((q) => { producible.add(`asked:${q.id}`); q.setsFlags?.forEach((f) => producible.add(f)); }));
  const checkCond = (ctx: string, cond: { requires?: string[]; requiresAny?: string[] }) =>
    [...(cond.requires ?? []), ...(cond.requiresAny ?? [])].forEach((f) => producible.has(f) || fail(`${ctx}: flag "${f}" can never be set`));
  c.items.forEach((i) => checkCond(i.id, i));
  c.interrogations.forEach((i) => i.questions.forEach((q) => checkCond(q.id, q)));
  c.timeline.forEach((t) => checkCond(t.id, t));
  c.suspects.forEach((s) => [...s.findings, ...s.contradictions].forEach((f, n) => checkCond(`${s.id} fact ${n}`, f)));

  // Greedy player simulation
  const flags = new Set<string>();
  let changed = true;
  let rounds = 0;
  while (changed) {
    changed = false;
    rounds++;
    for (const i of c.items) if (isMet(i, flags) && !flags.has(`viewed:${i.id}`)) { flags.add(`viewed:${i.id}`); changed = true; }
    for (const inter of c.interrogations)
      for (const q of inter.questions)
        if (isMet(q, flags) && !flags.has(`asked:${q.id}`)) { flags.add(`asked:${q.id}`); q.setsFlags?.forEach((f) => flags.add(f)); changed = true; }
  }
  c.items.forEach((i) => flags.has(`viewed:${i.id}`) || fail(`item unreachable: ${i.id}`));
  qIds.forEach((q) => flags.has(`asked:${q}`) || fail(`question unreachable: ${q}`));
  c.timeline.forEach((t) => {
    const vis = t.requires || t.requiresAny ? isMet(t, flags) : t.sources.some((s) => flags.has(`viewed:${s}`));
    if (!vis) fail(`timeline event never visible: ${t.id}`);
  });
  c.suspects.forEach((s) => [...s.findings, ...s.contradictions].forEach((f, n) => isMet(f, flags) || fail(`${s.id} fact ${n} never visible`)));

  const sol = (await c.loadSolution());
  if (!suspectIds.has(sol.culpritId)) fail("solution culprit unknown");
  if (!c.report.motives.some((m) => m.id === sol.motiveId)) fail("solution motive not an option");
  if (!c.report.methods.some((m) => m.id === sol.methodId)) fail("solution method not an option");
  [...sol.keyItemIds, ...sol.decisiveItemIds, ...Object.keys(sol.keyItemNotes)].forEach((id) => checkItem("solution", id));
  sol.keyItemIds.forEach((id) => sol.keyItemNotes[id] || fail(`no key note for ${id}`));

  console.log(`  items ${c.items.length}, questions ${qIds.size}, timeline ${c.timeline.length}, simulation rounds ${rounds}`);
}
if (errors) { console.error(`\n${errors} problem(s) found.`); process.exit(1); }
console.log("\n✓ All case data consistent and fully reachable.");
}
void main();
