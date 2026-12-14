import type { CaseMeta, CaseOverview, CrimeScene, ReportForm, Victim } from "@/types/case";

export const meta: CaseMeta = {
  id: "case-003",
  number: "SAG 003",
  police: "Nordjyllands Politi",
  journal: "NJP-2026-10-2271",
  profile: {
    initialTheory: "forsvinding (formodet drukning)",
    deception: "fælles alibi: vennerne dækker over hinanden",
    culpritRelation: "barndomsven og vært",
    motiveKind: "tavshed om en gammel forbrydelse",
    decisiveKind: "offerets sidste mobilvideo",
    obviousSuspect: "uskyldig, slagsmål aftenen før, lyver for gruppen",
    setting: "sommerhus i klitterne, Løkken",
  },
  title: "Klitten",
  crimeType: "Forsvinding",
  date: "10.–11. oktober 2026",
  location: "Hvorup Klit ved Løkken",
  difficulty: 4,
  difficultyLabel: "Erfaren",
  cover: "l-cover",
  tagline:
    "Fem barndomsvenner på drengetur i et sommerhus ved Løkken. Lørdag aften går Rasmus ned for at se solnedgangen og kommer aldrig tilbage. De fire andre var i huset hele aftenen – siger de. Gennemsøg deres telefoner.",
  estimatedTime: "60–120 min",
};

export const overview: CaseOverview = {
  task: "Find ud af, hvad der skete med Rasmus Krog – og om nogen i sommerhuset ved mere, end de siger. Gennemsøg telefonerne: Fund i beskeder, fotos og videoer åbner nyt materiale.",
  suspectsIntro: "Seks personer: de fire venner i sommerhuset, Rasmus' kæreste – og en mand fra Løkken, som Rasmus skrev til to dage før.",
  briefingFrom: "Vicepolitiinspektør Jens Kold — Nordjyllands Politi, Hjørring",
  briefing: [
    "Søndag den 11. oktober kl. 07:52 ringede Anders Bech (32) og meldte sin ven Rasmus Krog (31) savnet. Fem venner fra Hjørring havde siden torsdag holdt drengetur i Anders' forældres sommerhus i Hvorup Klit syd for Løkken.",
    "Ifølge vennerne gik Rasmus lørdag ca. kl. 17:50 ned til stranden for at se solnedgangen. Han kom ikke tilbage. Vennerne ledte efter ham fra kl. 21, men ringede først til politiet søndag morgen.",
    "Søndag kl. 11:20 fandt redningstjenesten Rasmus' gule hue i vandkanten nord for sommerhusområdet. Eftersøgningen med helikopter og hunde har ikke fundet ham. Kystredningstjenesten mener, at han kan være druknet.",
    "Jeg er ikke sikker. Vennerne fortæller præcis den samme historie, ned til minuttet. Der var et slagsmål fredag aften, og de ventede til søndag morgen med at ringe – over 14 timer, efter at han sidst blev set. Vi har fået lov til at se deres telefoner. Gå dem igennem.",
  ],
  objectives: [
    { text: "Find ud af, hvornår og hvor Rasmus sidst blev set.", done: { requires: ["viewed:e-telco-rasmus"] } },
    { text: "Afhør alle seks – og bed om at se telefonerne.", done: "interviews" },
    { text: "Gennemsøg telefonerne for beskeder, fotos og videoer fra lørdag aften.", done: { requires: ["found:terrace-video"] } },
    { text: "Find ud af, om alle var i huset hele aftenen.", done: { requires: ["group_lie"] } },
    { text: "Find Rasmus.", done: { requires: ["viewed:d-dogsearch"] } },
    { text: "Aflever din slutrapport.", done: "closed" },
  ],
  keyFacts: [
    ["Journalnummer", "NJP-2026-10-2271"],
    ["Savnet", "Rasmus Krog, 31 år"],
    ["Sidst set", "Lør. 10. okt. 2026, ca. kl. 17:50"],
    ["Sted", "Sommerhus, Hvorup Klit, 9480 Løkken"],
    ["Meldt savnet", "Søn. 11. okt. kl. 07:52"],
    ["Fund", "Hans gule hue i vandkanten, søn. kl. 11:20"],
  ],
};

export const victim: Victim = {
  name: "Rasmus Krog",
  age: 31,
  portrait: "rasmus",
  personal: [
    ["Født", "2. marts 1995, Hjørring"],
    ["Stilling", "Elektriker"],
    ["Bopæl", "Hjørring, med kæresten Louise Holm"],
    ["Telefon", "Mangler – sidste kontakt med nettet lør. kl. 18:47"],
  ],
  background: [
    "Rasmus er vokset op i Hjørring med Anders, Thomas, Simon og Emil. De har holdt drengetur sammen hvert efterår siden gymnasiet.",
    "Kæresten Louise Holm fortæller, at han siden sidste sommer har sovet dårligt og været indesluttet. Han sagde, at han på turen skulle »rydde op i noget«.",
    "Han kunne godt lide at gå alene ved havet og filme solnedgangen til Louise.",
  ],
  lastKnown: [
    "Lør. 13:10 — Gruppefoto på terrassen. Rasmus i sin gule hue.",
    "Lør. ca. 17:50 — Går fra sommerhuset mod stranden for at se solnedgangen (vennernes forklaring).",
    "Lør. 18:47 — Hans telefon har sidste kontakt med mobilnettet.",
    "Søn. 11:20 — Hans gule hue findes i vandkanten nord for sommerhusområdet.",
  ],
  causeLabel: "Status",
  causeOfDeath: "Savnet siden lørdag 10. oktober ca. kl. 17:50. Kystredningstjenestens foreløbige vurdering: mulig drukning.",
  foundBy: "Meldt savnet af Anders Bech søndag kl. 07:52. Huen fundet af Kystredningstjenesten søndag kl. 11:20.",
  linkedItems: ["d-report", "d-search", "e-cap", "d-louise", "e-telco-rasmus"],
};

export const scene: CrimeScene = {
  title: "Sommerhuset i Hvorup Klit",
  photo: { scene: "l-house", caption: "Stuen i sommerhuset søndag formiddag (E-01)" },
  plan: {
    title: "Situationsplan – sommerhuset og klitten",
    shapes: [
      { kind: "water", x: 20, y: 20, w: 90, h: 340, label: "HAVET" },
      { kind: "outdoor", x: 110, y: 20, w: 120, h: 340, label: "STRAND OG KLIT" },
      { kind: "outdoor", x: 230, y: 20, w: 350, h: 120, label: "KLITHEDE" },
      { kind: "room", x: 330, y: 160, w: 170, h: 110, label: "SOMMERHUS" },
      { kind: "outdoor", x: 260, y: 160, w: 70, h: 110, label: "TERRASSE" },
      { kind: "road", x: 500, y: 140, w: 60, h: 220, label: "GRUSVEJ" },
      { kind: "outdoor", x: 330, y: 270, w: 170, h: 70, label: "INDKØRSEL" },
      { kind: "door", x: 320, y: 200, w: 20, h: 30 },
    ],
    zones: {
      living: { x: 340, y: 170, w: 150, h: 90 },
      terrace: { x: 265, y: 170, w: 60, h: 90, dashed: true },
      driveway: { x: 340, y: 278, w: 150, h: 55, dashed: true },
      path: { x: 120, y: 30, w: 200, h: 120, dashed: true },
    },
    points: [
      { x: 300, y: 215, label: "1" },
      { x: 180, y: 60, label: "2" },
    ],
  },
  address: "Sommerhus, Hvorup Klit, 9480 Løkken (fiktiv adresse) — træhus i klitterne, ca. 600 m fra stranden. Stien fra terrassen går over klitheden ned til vandet.",
  description: [
    "Sommerhuset tilhører Anders Bechs forældre. Fem mænd har boet her siden torsdag. Der er ingen tegn på, at noget er sket i eller ved huset.",
    "Fra terrassen fører en sti over klitheden ned til stranden. Mod nord ligger en række gamle tyske bunkere i klitkanten. Løkken by ligger ca. 3 km mod nord.",
    "Indkørslen har plads til to biler. Anders' sølvgrå stationcar og Emils lille røde bil holdt her i weekenden.",
  ],
  zones: [
    { id: "living", name: "Stuen", description: "Pokerbordet står fremme med kort og jetoner. Tomme ølflasker fra lørdag aften.", items: ["e-house"], markers: [] },
    { id: "terrace", name: "Terrassen", description: "Herfra blev gruppefotoet taget lørdag kl. 13:10. Udsigt over klitheden mod havet.", items: ["e-group"], markers: ["1 — Terrassen"] },
    { id: "driveway", name: "Indkørslen", description: "To parkeringspladser foran huset.", items: ["d-neighbour"] },
    { id: "path", name: "Stien til stranden", description: "Rasmus' vej mod havet. Huen blev fundet i vandkanten ca. 2 km mod nord.", items: ["e-cap", "d-search"], markers: ["2 — Stien mod stranden"] },
  ],
};

export const report: ReportForm = {
  maxSupportingEvidence: 6,
  culpritTitle: "Hvem er skyld i, at Rasmus forsvandt?",
  methodTitle: "Hvad skete der med Rasmus?",
  motives: [
    { id: "jealousy", label: "Jalousi efter beskeder til Rasmus' kæreste og slagsmålet fredag" },
    { id: "debt", label: "Et lån på 40.000 kr., som Rasmus ikke kunne betale tilbage" },
    { id: "silence", label: "At forhindre Rasmus i at gå til politiet med en gammel forbrydelse" },
    { id: "revenge", label: "Hævn over en ulykke, der ødelagde en fars liv" },
    { id: "insurance", label: "En livsforsikring på 1,2 mio. kr." },
    { id: "none", label: "Intet motiv – Rasmus druknede ved et uheld" },
  ],
  methods: [
    { id: "drowned", label: "Han gik i vandet i tusmørket og druknede ved et uheld. Strømmen førte huen mod nord." },
    { id: "left", label: "Han forlod frivilligt området, smed sin telefon og holder sig skjult." },
    { id: "bunker", label: "Han mødte en, han kendte, ved bunkerne, blev skubbet ned og gravet ned i sandet. Huen og telefonen endte i havet." },
    { id: "car", label: "Han blev samlet op i en bil på grusvejen, kørt væk og skjult et andet sted." },
  ],
  questions: [
    {
      id: "time",
      title: "Hvornår døde Rasmus?",
      short: "Tidspunkt",
      options: [
        { id: "t1750", label: "Kort efter at han gik, mellem 17:50 og 18:10" },
        { id: "t1831", label: "Mellem 18:31 og 18:47" },
        { id: "t2100", label: "Om aftenen, mens vennerne ledte efter ham (21–23)" },
        { id: "night", label: "Natten til søndag" },
      ],
    },
    {
      id: "cover",
      title: "Hvem i huset dækkede over gerningspersonen?",
      short: "Dækket over",
      options: [
        { id: "nobody", label: "Ingen – de andre vidste ikke, at han var væk" },
        { id: "emil", label: "Kun Emil" },
        { id: "all", label: "De tre andre venner – de løj om, at alle fire var hjemme, men vidste ikke, hvad de dækkede over" },
        { id: "accomplice", label: "Thomas og Simon – de hjalp med at skjule Rasmus" },
      ],
    },
  ],
};
