/**
 * Creates a new case skeleton and registers it.
 * Run: npm run case:new -- 003 "Titel" "By"
 *
 * The skeleton compiles and validates, but every text is a placeholder. Fill in all files,
 * then run `npm run validate:case` (references, reachability, variety between cases) and
 * `npm run case:report -- case-003` (unlock depth of the key evidence).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [num, title = "Ny sag", city = "By"] = process.argv.slice(2);
if (!num || !/^\d{3}$/.test(num)) {
  console.error('Brug: npm run case:new -- 003 "Titel" "By"');
  process.exit(1);
}
const id = `case-${num}`;
const dir = join("src/data/cases", id);
if (existsSync(dir)) {
  console.error(`${dir} findes allerede.`);
  process.exit(1);
}
mkdirSync(dir, { recursive: true });
const v = `case${num}`;

const files: Record<string, string> = {
  "meta.ts": `import type { CaseMeta, CaseOverview, CrimeScene, ReportForm, Victim } from "@/types/case";

// Udfyld profilen ærligt: validate:case afviser en sag, der deler for mange træk med en eksisterende.
// Se "Variation" i README, før du skriver plottet.
export const meta: CaseMeta = {
  id: "${id}",
  number: "SAG ${num}",
  police: "TODO Politikreds",
  journal: "TODO-2027-01-0001",
  profile: {
    initialTheory: "TODO hvad politiet først tror (${num})",
    deception: "TODO hvordan gerningspersonen skjuler sandheden (${num})",
    culpritRelation: "TODO gerningspersonens forhold til offeret (${num})",
    motiveKind: "TODO motivtype (${num})",
    decisiveKind: "TODO hvilken slags bevis der fælder (${num})",
    obviousSuspect: "TODO den mest oplagte mistænktes rolle (${num})",
    setting: "TODO sted, ${city}",
  },
  title: ${JSON.stringify(title)},
  crimeType: "TODO",
  date: "TODO",
  location: "TODO, ${city}",
  difficulty: 3,
  difficultyLabel: "Øvet",
  cover: "cover",
  tagline: "TODO",
  estimatedTime: "60–120 min",
};

export const overview: CaseOverview = {
  task: "TODO spillerens opgave i én sætning.",
  suspectsIntro: "TODO én linje til siden med mistænkte.",
  briefingFrom: "TODO",
  briefing: ["TODO"],
  objectives: [{ text: "TODO", done: "closed" }],
  keyFacts: [["Journalnummer", "TODO"]],
};

export const victim: Victim = {
  name: "TODO Offer",
  age: 50,
  portrait: "henrik",
  personal: [["Født", "TODO"]],
  background: ["TODO"],
  lastKnown: ["TODO"],
  causeOfDeath: "TODO",
  foundBy: "TODO",
  linkedItems: ["e-first"],
};

export const scene: CrimeScene = {
  title: "TODO",
  photo: { scene: "cover", caption: "TODO" },
  plan: { title: "TODO", shapes: [{ kind: "room", x: 40, y: 40, w: 520, h: 300, label: "TODO" }], zones: { main: { x: 60, y: 60, w: 200, h: 120 } } },
  address: "TODO",
  description: ["TODO"],
  zones: [{ id: "main", name: "TODO", description: "TODO", items: ["e-first"] }],
};

export const report: ReportForm = {
  maxSupportingEvidence: 5,
  motives: [
    { id: "m1", label: "TODO" },
    { id: "m2", label: "TODO" },
  ],
  methods: [
    { id: "x1", label: "TODO" },
    { id: "x2", label: "TODO" },
  ],
  // Valgfrit: ekstra spørgsmål til rapporten (fx gerningssted, tidspunkt, medvirkende).
  questions: [],
};
`,
  "suspects.ts": `import type { Suspect } from "@/types/case";

export const suspects: Suspect[] = [
  ${["a", "b"]
    .map(
      (s) => `{
    id: "${s}",
    name: "TODO Person ${s.toUpperCase()}",
    age: 40,
    portrait: "${s === "a" ? "jonas" : "sofie"}",
    role: "TODO",
    relation: "TODO",
    personal: [["Født", "TODO"]],
    background: ["TODO"],
    motive: "TODO",
    statedAlibi: "TODO",
    findings: [],
    contradictions: [],
    linkedItems: ["e-first"],
  }`,
    )
    .join(",\n  ")},
];
`,
  "items.ts": `import type { CaseItem } from "@/types/case";

export const items: CaseItem[] = [
  {
    id: "e-first",
    code: "E-01",
    kind: "evidence",
    title: "TODO",
    category: "Gerningsstedsfoto",
    datetime: "TODO",
    source: "TODO",
    summary: "TODO",
    observations: ["TODO"],
    content: [{ type: "paragraph", text: "TODO" }],
    linkedSuspects: [],
  },
  {
    id: "e-second",
    code: "E-02",
    kind: "evidence",
    title: "TODO",
    category: "Teknisk spor",
    datetime: "TODO",
    source: "TODO",
    summary: "TODO",
    requires: ["asked:a.first"],
    observations: ["TODO"],
    content: [{ type: "paragraph", text: "TODO" }],
    linkedSuspects: ["a"],
  },
];
`,
  "interrogations.ts": `import type { Interrogation } from "@/types/case";

export const interrogations: Interrogation[] = [
  ${["a", "b"]
    .map(
      (s) => `{
    suspectId: "${s}",
    room: "TODO",
    intro: "TODO",
    questions: [{ id: "${s}.first", text: "TODO", category: "Alibi", answer: [{ by: "suspect", text: "TODO" }] }],
  }`,
    )
    .join(",\n  ")},
];
`,
  "timeline.ts": `import type { TimelineEvent } from "@/types/case";

export const timeline: TimelineEvent[] = [
  { id: "t01", at: "2027-01-01T20:00", title: "TODO", detail: "TODO", category: "Offer", kind: "verified", people: ["henrik"], sources: ["e-first"] },
];
`,
  "geo.ts": `import type { CaseGeo } from "@/types/geo";

// Fiktive steder på virkelige koordinater. Tjek afstande og rejsetider med OSRM, før de skrives i sagen.
export const geo: CaseGeo = {
  area: {
    country: "Danmark",
    countryCode: "dk",
    city: ${JSON.stringify(city)},
    areaName: "Testområde ${city}",
    bounds: [10.0, 56.4, 10.1, 56.5],
    center: [10.05, 56.45],
    zoom: 12,
    outline: [[10.0, 56.4], [10.1, 56.4], [10.1, 56.5], [10.0, 56.5], [10.0, 56.4]],
    crimeScene: [10.05, 56.45],
  },
  window: { from: "2027-01-01T18:00", to: "2027-01-02T08:00" },
  locations: [
    {
      id: "loc-scene",
      kind: "crime-scene",
      name: "TODO",
      caseAddress: "TODO",
      realArea: "TODO",
      position: [10.05, 56.45],
      accuracy: "omtrentlig",
      description: "TODO",
      suspects: [],
      items: ["e-first"],
      events: ["t01"],
    },
  ],
  alibis: [],
  travelNotes: [],
};
`,
  "hints.ts": `import type { CaseHint } from "@/types/case";

export const hints: CaseHint[] = [{ id: "h-final", title: "TODO", nudge: "TODO", concrete: "TODO" }];
`,
  "solution.ts": `import type { CaseSolution } from "@/types/case";

/** Sagens faste sandhed. Indlæses først, når rapporten er indsendt. */
const solution: CaseSolution = {
  culpritId: "a",
  motiveId: "m1",
  methodId: "x1",
  decisiveItemIds: ["e-second"],
  keyItemIds: ["e-second"],
  keyItemNotes: { "e-second": "TODO" },
  headline: "TODO",
  summary: ["TODO"],
  reconstructionTitle: "Rekonstruktion – TODO",
  reconstruction: [{ time: "20:00", text: "TODO" }],
  cleared: { b: "TODO" },
  twist: "TODO",
};

export default solution;
`,
  "index.ts": `import type { CaseData } from "@/types/case";
import { meta, overview, victim, scene, report } from "./meta";
import { suspects } from "./suspects";
import { items } from "./items";
import { interrogations } from "./interrogations";
import { timeline } from "./timeline";
import { geo } from "./geo";
import { hints } from "./hints";

export const ${v}: CaseData = {
  meta,
  overview,
  victim,
  scene,
  suspects,
  items,
  interrogations,
  timeline,
  report,
  geo,
  hints,
  loadSolution: () => import("./solution").then((m) => m.default),
};
`,
};

for (const [name, text] of Object.entries(files)) writeFileSync(join(dir, name), text);

const reg = "src/data/cases/index.ts";
let idx = readFileSync(reg, "utf8");
idx = idx.replace(/(import \{ case\d+ \} from "\.\/case-\d+";\n)(?![\s\S]*import \{ case\d+ \})/, `$1import { ${v} } from "./${id}";\n`);
idx = idx.replace(/export const CASES: CaseData\[\] = \[([^\]]*)\];/, (_, list) => `export const CASES: CaseData[] = [${list}, ${v}];`);
writeFileSync(reg, idx);

console.log(`Oprettet ${dir} og registreret i ${reg}.`);
console.log("Næste skridt: udfyld filerne, kør npm run validate:case og npm run case:report -- " + id);
