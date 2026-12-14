/**
 * Authoring overview of one case: how deep each item and question sits in the unlock chain,
 * which material the solution and hints rely on, and the variety profile.
 * Run: npm run case:report -- case-002
 */
import { CASES } from "../src/data/cases";
import { isMet } from "../src/lib/game/conditions";

async function main() {
  const id = process.argv[2];
  const c = CASES.find((x) => x.meta.id === id);
  if (!c) {
    console.error(`Ukendt sag "${id ?? ""}". Kendte sager: ${CASES.map((x) => x.meta.id).join(", ")}`);
    process.exit(1);
  }
  const sol = await c.loadSolution();
  console.log(`${c.meta.number} — ${c.meta.title} (${c.meta.location})\n`);

  // Layered unlock simulation: each layer only uses flags from the previous layers.
  const flags = new Set<string>();
  const depth = new Map<string, number>();
  for (let layer = 0; layer < 50; layer++) {
    const add: string[] = [];
    const newFlags: string[] = [];
    for (const i of c.items) if (!flags.has(`viewed:${i.id}`) && isMet(i, flags)) add.push(`viewed:${i.id}`);
    for (const inter of c.interrogations)
      for (const q of inter.questions)
        if (!flags.has(`asked:${q.id}`) && isMet(q, flags)) {
          add.push(`asked:${q.id}`);
          newFlags.push(...(q.setsFlags ?? []));
        }
    if (!add.length) break;
    console.log(`Lag ${layer}: ${add.map((f) => f.replace(/^viewed:/, "").replace(/^asked:/, "?")).join(", ")}`);
    add.forEach((f) => {
      flags.add(f);
      depth.set(f, layer);
    });
    newFlags.forEach((f) => flags.add(f));
  }

  const item = (id: string) => c.items.find((i) => i.id === id)!;
  console.log("\nNøglebeviser (dybde i kæden):");
  for (const k of sol.keyItemIds)
    console.log(`  ${item(k).code.padEnd(5)} ${item(k).title}  · lag ${depth.get(`viewed:${k}`) ?? "?"}${sol.decisiveItemIds.includes(k) ? "  · AFGØRENDE" : ""}`);

  const cited = new Set([...sol.keyItemIds, ...c.hints.flatMap((h) => [...(h.done?.requires ?? []), ...(h.done?.requiresAny ?? [])].map((f) => f.replace("viewed:", "")))]);
  const unused = c.items.filter((i) => !cited.has(i.id));
  console.log(`\nMateriale uden for løsningen og hints (${unused.length}) – røde sild eller baggrund:`);
  unused.forEach((i) => console.log(`  ${i.code.padEnd(5)} ${i.title}`));

  console.log("\nSagsprofil:");
  Object.entries(c.meta.profile).forEach(([k, v]) => console.log(`  ${k.padEnd(16)} ${v}`));
  console.log(`  rapportspørgsmål ${(c.report.questions ?? []).map((q) => q.short).join(", ") || "ingen"}`);
}
void main();
