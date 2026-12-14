import type { CaseMeta, CaseOverview, CrimeScene, ReportForm, Victim } from "@/types/case";

export const meta: CaseMeta = {
  id: "case-002",
  number: "SAG 002",
  police: "Østjyllands Politi",
  journal: "ØJP-2026-12-1183",
  profile: {
    initialTheory: "ulykke (drukning)",
    deception: "falsk livstegn fra offerets telefon",
    culpritRelation: "hemmelig partner og kollega",
    motiveKind: "afvisning",
    decisiveKind: "mastdata og gerningssted opstrøms",
    obviousSuspect: "uskyldig, taler sandt",
    setting: "å og havn, Randers",
  },
  title: "Strømmen",
  crimeType: "Formodet drukneulykke",
  date: "4.–5. december 2026",
  location: "Randers Havn, Randers",
  difficulty: 4,
  difficultyLabel: "Erfaren",
  cover: "r-cover",
  tagline:
    "En vognmand findes druknet i Randers Havn morgenen efter firmaets julefrokost. Promille, glat kaj, ingen vidner. Alt peger på en ulykke. Men han druknede ikke dér, hvor han blev fundet.",
  estimatedTime: "75–150 min",
};

export const overview: CaseOverview = {
  task: "Politiet regner med, at en beruset mand faldt i havnen på vej hjem. Din opgave er først at finde ud af, om det overhovedet er en forbrydelse – og i så fald hvor, hvornår og af hvem.",
  suspectsIntro:
    "Fire personer stod Jesper Kragh nær den sidste aften. Nogle af dem lyver – men ikke nødvendigvis af den grund, du tror. Profilerne opdateres, efterhånden som du finder nye oplysninger.",
  briefingFrom: "Politikommissær Henning Dahl — Østjyllands Politi, Efterforskningsafdelingen, Randers",
  briefing: [
    "Lørdag den 5. december kl. 07:58 ringede en havnearbejder 1-1-2 og meldte en livløs mand i vandet ved kajen ved Bådevænget i Randers Havn. Manden blev identificeret som vognmand Jesper Kragh (41), indehaver af Kragh Transport ApS.",
    "Jesper Kragh var fredag aften til firmaets julefrokost på Restaurant Pakhus 9 ved Tørvebryggen. Han gik derfra alene kl. 00:52, tydeligt beruset, og sagde, at han ville gå hjem til sin lejlighed ved havnen. Patruljen og vagthavende har sagen registreret som en drukneulykke: han er faldet i vandet fra kajen på vej hjem.",
    "Det er sandsynligvis rigtigt. Men obduktionen har et par detaljer, jeg ikke kan få til at passe, og hans telefon er væk. Før vi lukker sagen, vil jeg vide præcis, hvor han gik i vandet, og hvornår.",
    "Hvis det viser sig ikke at være en ulykke, vil jeg vide, hvem der er ansvarlig – og om vedkommende havde hjælp. Kom ikke til mig med en teori, du ikke kan dokumentere.",
  ],
  objectives: [
    { text: "Afgør, om Jesper Kraghs død var en ulykke.", done: { requires: ["viewed:d-autopsy", "viewed:d-quay"] } },
    { text: "Find ud af, hvor og hvornår han gik i vandet.", done: { requires: ["viewed:e-telco-jesper", "viewed:d-jetty"] } },
    { text: "Efterprøv forklaringerne fra de fire personer, der stod ham nærmest.", done: "interviews" },
    { text: "Afgør, hvem der er ansvarlig, og om vedkommende handlede alene.", done: "closed" },
  ],
  keyFacts: [
    ["Journalnummer", "ØJP-2026-12-1183"],
    ["Afdøde", "Jesper Kragh, 41 år"],
    ["Fundet", "Lør. 5. dec. 2026, kl. 07:55"],
    ["Findested", "Kajen ved Bådevænget, Randers Havn"],
    ["Anmelder", "Havnearbejder Poul Engberg"],
    ["Foreløbig klassifikation", "Drukneulykke"],
  ],
};

export const victim: Victim = {
  name: "Jesper Kragh",
  age: 41,
  portrait: "jesper",
  personal: [
    ["Født", "9. september 1985, Randers"],
    ["Stilling", "Indehaver og direktør, Kragh Transport ApS"],
    ["Bopæl", "Skippergangen 6, 3. tv., 8900 Randers C (siden september)"],
    ["Civilstand", "Gift med Maria Kragh (2012), separeret"],
    ["Børn", "Ida (12) og Oscar (9)"],
    ["Højde / vægt", "186 cm / 94 kg"],
  ],
  background: [
    "Overtog vognmandsforretningen efter sin far, Erik Kragh, i 2016. Firmaet har 22 ansatte og 14 lastbiler og holder til ved havnen. Jesper ejede 70 %, lillebroren Nikolaj 30 %.",
    "Flyttede i september fra familiens hus i Dronningborg til en lejlighed ved havnen. Skilsmissen var ikke underskrevet.",
    "Beskrives af medarbejdere som hårdtarbejdende, kort for hovedet og hurtig til at træffe beslutninger. Han fyrede chauffør Kenneth Bach den 27. november.",
    "Havde i efteråret forhandlet med et større logistikfirma om at sælge Kragh Transport.",
  ],
  lastKnown: [
    "18:30 — Ankommer til julefrokosten på Pakhus 9.",
    "23:31 — Skænderi ved restaurantens dør med den fyrede chauffør Kenneth Bach.",
    "00:44 — Bestiller to snapse og en øl i baren.",
    "00:52 — Forlader restauranten alene. Siger, at han går hjem.",
    "00:58 — Ringer til sin kone, Maria (41 sekunder).",
  ],
  causeOfDeath: "Drukning. Kraniebrud og hjernerystelse efter slag mod baghovedet før drukningen.",
  foundBy: "Havnearbejder Poul Engberg, lørdag den 5. december kl. 07:55.",
  linkedItems: ["d-autopsy", "e-findspot", "e-belongings", "d-patrol"],
};

export const scene: CrimeScene = {
  title: "Kajen ved Bådevænget",
  photo: { scene: "r-findspot", caption: "Oversigtsfoto · findestedet ved kajen (E-01)" },
  plan: {
    title: "Situationsplan – findestedet",
    shapes: [
      { kind: "water", x: 30, y: 210, w: 540, h: 160, label: "RANDERS HAVN · STRØM MOD ØST →" },
      { kind: "road", x: 30, y: 30, w: 540, h: 55, label: "BÅDEVÆNGET" },
      { kind: "outdoor", x: 30, y: 85, w: 540, h: 95, label: "GRÆSAREAL / STI" },
      { kind: "room", x: 60, y: 100, w: 120, h: 60, label: "REDSKABSSKUR" },
    ],
    zones: {
      quayedge: { x: 230, y: 180, w: 220, h: 30 },
      water: { x: 250, y: 215, w: 180, h: 70, dashed: true },
      path: { x: 200, y: 90, w: 300, h: 80, dashed: true },
      belongings: { x: 460, y: 100, w: 90, h: 70 },
    },
    points: [{ x: 330, y: 240, label: "1" }, { x: 505, y: 135, label: "4" }],
  },
  address: "Kajen ved Bådevænget, Randers Havn — betonkaj med fortøjningspæle og lejder ned til vandet, ca. 1,5 km øst for Tørvebryggen.",
  description: [
    "Afdøde blev fundet drivende med ansigtet nedad ca. to meter fra kajkanten, mellem to fortøjningspæle. Han var iført mørk uldfrakke, skjorte, jeans og læderstøvler. Liget blev bjærget af brandvæsenet kl. 08:31.",
    "Kajen ved findestedet er af beton med en kantliste af stål. Der er ingen rækværk. Der er ikke fundet blod, glas eller andre spor på kajen eller stien.",
    "Vandet i havnen strømmer mod øst ud mod fjorden. Strømmen var kraftig natten til lørdag efter flere dages regn.",
  ],
  zones: [
    {
      id: "quayedge",
      name: "Kajkanten",
      description: "Betonkaj med stålkant ved findestedet. Ingen spor af fald eller kamp.",
      items: ["e-findspot", "d-patrol"],
      markers: ["2 — Kajkant", "3 — Lejder"],
    },
    {
      id: "water",
      name: "Vandet ved fortøjningspælene",
      description: "Her lå afdøde, da han blev fundet. Strømmen presser drivende genstande ind mod pælene.",
      items: ["e-findspot", "e-hydro"],
      markers: ["1 — Afdøde"],
    },
    {
      id: "path",
      name: "Stien langs kajen",
      description: "Grussti mellem Bådevænget og kajen. Den er ikke belyst om natten.",
      items: ["d-patrol"],
    },
    {
      id: "belongings",
      name: "Afdødes ejendele",
      description: "Det, der blev fundet på liget og i frakken. Telefonen mangler.",
      items: ["e-belongings", "d-autopsy"],
      markers: ["4 — Ejendele (registreret på stedet)"],
    },
  ],
};

export const report: ReportForm = {
  maxSupportingEvidence: 6,
  culpritTitle: "Hvem er ansvarlig for Jesper Kraghs død?",
  methodTitle: "Hvad skete der med Jesper Kragh?",
  motives: [
    { id: "inheritance", label: "At arve boet og pensionen, før skilsmissen blev underskrevet" },
    { id: "jealousy", label: "Jalousi: afdøde havde fundet en ny" },
    { id: "firm-sale", label: "At forhindre salget af familiefirmaet" },
    { id: "drunk-driving", label: "At skjule en spirituskørsel" },
    { id: "revenge", label: "Hævn over en uretfærdig fyring" },
    { id: "rejection", label: "Afvisning: afdøde afsluttede et hemmeligt forhold – og en fælles fremtid – samme aften" },
    { id: "robbery", label: "Røveri af telefon og penge" },
  ],
  methods: [
    { id: "accident", label: "Ulykke: Jesper gik hjem langs havnen, faldt i vandet fra kajen ved Toldbodgade og druknede." },
    { id: "assault-quay", label: "Jesper blev overfaldet på vej hjem langs havnen, slået ned og skubbet i vandet." },
    { id: "hit-run", label: "Jesper blev påkørt af en beruset bilist på Toldbodgade og lagt i havnen for at skjule påkørslen." },
    {
      id: "jetty",
      label:
        "Jesper blev hentet i bil og kørt til en træbro opstrøms. Under et skænderi blev han skubbet, slog hovedet og faldt bevidstløs i åen. Gerningspersonen lod ham ligge, tog hans telefon og sendte en sms, så det så ud, som om han stadig var i live.",
    },
    { id: "suicide", label: "Selvmord: Jesper gik selv i vandet efter at have sendt en sidste besked." },
  ],
  questions: [
    {
      id: "place",
      short: "Gerningssted",
      title: "Hvor gik Jesper i vandet?",
      hint: "Findestedet og gerningsstedet er ikke nødvendigvis det samme.",
      options: [
        { id: "quay", label: "Kajen ved Toldbodgade – på vejen hjem" },
        { id: "findspot", label: "Kajen ved Bådevænget – hvor han blev fundet" },
        { id: "bridge", label: "Stien ved broen over Gudenåen ved Tørvebryggen" },
        { id: "jetty", label: "Kanobroen ved Vasen – ca. 3,5 km opstrøms" },
      ],
    },
    {
      id: "time",
      short: "Tidspunkt",
      title: "Hvornår gik han i vandet?",
      options: [
        { id: "t0055", label: "Mellem 00:55 og 01:05 – lige efter, at han gik fra julefrokosten" },
        { id: "t0119", label: "Mellem 01:19 og 01:23" },
        { id: "t0145", label: "Mellem 01:45 og 02:00 – efter den sidste sms" },
        { id: "t0400", label: "Mellem kl. 04 og 06 om morgenen" },
      ],
    },
    {
      id: "help",
      short: "Medvirkende",
      title: "Havde gerningspersonen hjælp?",
      options: [
        { id: "none", label: "Nej – gerningspersonen handlede alene" },
        { id: "maria", label: "Ja – Maria Kragh kørte til havnen og hjalp bagefter" },
        { id: "nikolaj", label: "Ja – Nikolaj Kragh dækkede med sms'en om, at Jesper sov hos ham" },
        { id: "kenneth", label: "Ja – Kenneth Bach lokkede Jesper ud fra restauranten" },
      ],
    },
  ],
};
