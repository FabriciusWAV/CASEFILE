/** Checks that saved progress survives case updates (npm run test:saves). */
import { getCase } from "../src/data/cases";
import { reconcileProgress } from "../src/lib/game/reconcile";
import { emptyProgress } from "../src/lib/game/progression";
const d = getCase("case-003")!;
const old: any =  { ...emptyProgress("case-003"), status: "active", flags: ["viewed:d-louise", "viewed:e-telco-rasmus", "viewed:gone"], discovered: ["d-report", "e-gone"], viewed: ["d-report", "e-gone"], askedQuestions: ["simon.night", "simon.removed"],
  board: { nodes: [{ id: "a", type: "item", refId: "e-gone", x: 0, y: 0 }, { id: "b", type: "suspect", refId: "anders", x: 0, y: 0 }, { id: "c", type: "note", x: 0, y: 0 }], edges: [{ id: "e1", from: "a", to: "b" }, { id: "e2", from: "b", to: "c" }] } };
delete old.hints; delete old.relevant; delete old.notes;
const r = reconcileProgress(d, old);
const ok = (c: boolean, m: string) => { console.log((c ? "OK  " : "FAIL") + " " + m); if (!c) process.exitCode = 1; };
ok(!r.discovered.includes("e-gone") && r.discovered.includes("e-cloud-rasmus") && r.discovered.includes("e-kim-post"), "discovered pruned + new unlocks");
ok(r.viewed.join() === "d-report", "viewed pruned");
ok(r.askedQuestions.join() === "simon.night", "questions pruned");
ok(r.board.nodes.map(n => n.id).join() === "b,c" && r.board.edges.map(e => e.id).join() === "e2", "board pruned");
ok(Array.isArray(r.relevant) && typeof r.notes === "object", "defaults filled");
const ns = reconcileProgress(d, emptyProgress("case-003"));
ok(ns.discovered.length === 0, "not started stays empty");
