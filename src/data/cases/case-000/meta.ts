import type { CaseMeta, CaseOverview, CrimeScene, ReportForm, Victim } from "@/types/case";

/**
 * ØVELSESSAG — a short, easy practice case that shows every part of the game.
 * Optional: it is listed apart from the real cases and does not count in the statistics.
 */
export const meta: CaseMeta = {
  id: "case-000",
  number: "ØVELSE",
  tutorial: true,
  police: "Fyns Politi",
  journal: "FYP-2026-11-0602",
  profile: {
    initialTheory: "tyveri, ukendt gerningsmand",
    deception: "falsk alibi: hjemme hele aftenen",
    culpritRelation: "ansat",
    motiveKind: "spillegæld",
    decisiveKind: "overvågning fra nabobutik",
    obviousSuspect: "uskyldig med pengeproblemer, taler sandt",
    setting: "bageri, Odense",
  },
  title: "Bageriets kasse",
  crimeType: "Tyveri",
  date: "28.–29. november 2026",
  location: "Vestergade, Odense",
  difficulty: 1,
  difficultyLabel: "Øvelse",
  cover: "t-cover",
  tagline:
    "Weekendens kontanter er væk fra Bageriet Kringlen i Odense. Ingen har brudt ind, og kun fire personer har nøgle. En kort øvelsessag, der viser dig, hvordan spillet virker.",
  estimatedTime: "10–20 min",
};

export const overview: CaseOverview = {
  task: "Dette er en øvelsessag. Find ud af, hvem der tog pengene fra bageriets kasse – og vis det med beviserne. Guiden nederst til højre viser dig vej.",
  suspectsIntro: "Tre ansatte har nøgle til bageriet og kender alarmkoden. Én af dem tog pengene.",
  briefingFrom: "Politiassistent Mette Brandt — Fyns Politi, Odense",
  briefing: [
    "Søndag den 29. november kl. 06:40 ringede bagermester Ida Holm og anmeldte et tyveri fra sin forretning, Bageriet Kringlen i Vestergade. Kontanterne fra fredag og lørdag – 8.400 kr. – var væk fra pengekassen på kontoret.",
    "Der er ingen tegn på indbrud. Dørene var låst, og alarmen var slået til, da Ida kom søndag morgen. Ud over Ida har kun tre ansatte nøgle og kender alarmkoden.",
    "Det her er en lille sag, og du skal ikke bruge lang tid på den. Find ud af, hvornår pengene forsvandt, tal med de tre ansatte, og tjek deres forklaringer. Aflever en rapport, når du ved, hvem det var.",
  ],
  objectives: [
    { text: "Find ud af, hvornår pengene forsvandt.", done: { requires: ["viewed:d-alarm"] } },
    { text: "Tal med de tre ansatte, der har nøgle.", done: "interviews" },
    { text: "Tjek deres forklaringer – også på kortet.", done: { requires: ["viewed:e-kiosk-cam"] } },
    { text: "Aflever din rapport.", done: "closed" },
  ],
  keyFacts: [
    ["Journalnummer", "FYP-2026-11-0602"],
    ["Anmelder", "Ida Holm, indehaver"],
    ["Opdaget", "Søn. 29. nov. 2026, kl. 06:25"],
    ["Sted", "Bageriet Kringlen, Vestergade, Odense C"],
    ["Stjålet", "8.400 kr. i kontanter"],
    ["Indbrudsspor", "Ingen"],
  ],
};

export const victim: Victim = {
  name: "Ida Holm",
  age: 52,
  portrait: "ida",
  personal: [
    ["Født", "14. februar 1974, Odense"],
    ["Stilling", "Bagermester og indehaver, Bageriet Kringlen"],
    ["Bopæl", "Odense SV"],
    ["Ansatte", "3 (bagersvend, ekspedient, bogholder)"],
  ],
  background: [
    "Ida har drevet Bageriet Kringlen i Vestergade i 19 år. Butikken har åbent alle dage fra kl. 06 og lukker kl. 14 i weekenden.",
    "Kontanterne fra fredag og lørdag bliver talt op lørdag efter lukketid og ligger i pengekassen på kontoret, til Ida sætter dem i banken mandag.",
    "Pengekassen står i en skuffe i skrivebordet. Nøglen til skuffen hænger på en krog bag melsækkene – det ved alle de ansatte.",
  ],
  lastKnown: [
    "Lør. 14:10 — Ida tæller kassen op: 8.400 kr. i sedler. Pengene lægges i pengekassen.",
    "Lør. 14:22 — Ida låser og slår alarmen til med sin egen kode.",
    "Søn. 06:02 — Ida slår alarmen fra og åbner bageriet.",
    "Søn. 06:25 — Ida finder pengekassen tom.",
  ],
  causeLabel: "Hvad skete der",
  causeOfDeath: "Tyveri af 8.400 kr. i kontanter fra pengekassen på kontoret. Ingen indbrudsspor.",
  foundBy: "Ida Holm selv, søndag den 29. november kl. 06:25.",
  linkedItems: ["e-office", "e-count", "d-report", "d-alarm"],
};

export const scene: CrimeScene = {
  title: "Bageriet Kringlen",
  photo: { scene: "t-office", caption: "Kontoret med den tomme pengekasse (E-01)" },
  plan: {
    title: "Plantegning – bageriet",
    shapes: [
      { kind: "road", x: 30, y: 300, w: 540, h: 60, label: "VESTERGADE" },
      { kind: "room", x: 30, y: 180, w: 300, h: 120, label: "BUTIK" },
      { kind: "room", x: 330, y: 180, w: 240, h: 120, label: "BAGERI" },
      { kind: "room", x: 330, y: 90, w: 140, h: 90, label: "KONTOR" },
      { kind: "outdoor", x: 30, y: 30, w: 300, h: 150, label: "GÅRD" },
      { kind: "outdoor", x: 470, y: 30, w: 100, h: 150, label: "PORT" },
      { kind: "door", x: 320, y: 120, w: 20, h: 30 },
    ],
    zones: {
      office: { x: 340, y: 100, w: 120, h: 70 },
      backdoor: { x: 290, y: 105, w: 60, h: 60, dashed: true },
      gate: { x: 480, y: 40, w: 80, h: 130, dashed: true },
    },
    points: [{ x: 400, y: 135, label: "1" }],
  },
  address: "Bageriet Kringlen, Vestergade, 5000 Odense C (fiktiv adresse) — butik mod gaden, bageri og kontor bagved. Bagdøren går ud til en gård med port til sidegaden.",
  description: [
    "Pengekassen stod åben i skrivebordsskuffen på kontoret. Den var tom bortset fra et par mønter. Hverken kassen, skuffen eller dørene er beskadiget.",
    "Bagdøren fra gården er låst med en almindelig nøgle. Alarmen styres fra et panel lige inden for bagdøren. Der er ingen personlige koder: Ida har en ejerkode, og de tre ansatte deler én personalekode.",
    "Gården har en port ud til sidegaden. Kiosken på hjørnet har et kamera over sin dør, som også fanger porten.",
  ],
  zones: [
    {
      id: "office",
      name: "Kontoret",
      description: "Skrivebordet med pengekassen. Skuffen var låst op med nøglen fra krogen bag melsækkene.",
      items: ["e-office", "e-count"],
      markers: ["1 — Pengekassen"],
    },
    {
      id: "backdoor",
      name: "Bagdøren og alarmpanelet",
      description: "Ingen tegn på indbrud. Alarmpanelet gemmer, hvornår alarmen slås til og fra – og med hvilken kode.",
      items: ["d-alarm", "d-staff"],
    },
    {
      id: "gate",
      name: "Gården og porten",
      description: "Vejen ind til bagdøren fra sidegaden. Kioskens kamera kan se porten.",
      items: ["e-kiosk-cam"],
    },
  ],
};

export const report: ReportForm = {
  maxSupportingEvidence: 4,
  culpritTitle: "Hvem tog pengene?",
  methodTitle: "Hvordan blev pengene taget?",
  motives: [
    { id: "phone", label: "Gæld på en mobiltelefon købt på afbetaling, med rykkere på vej" },
    { id: "gambling", label: "Spillegæld, der skulle betales samme weekend" },
    { id: "revenge", label: "Hævn efter en strid om vagtplanen" },
    { id: "hide", label: "At skjule fejl i bageriets regnskab" },
  ],
  methods: [
    { id: "breakin", label: "Nogen brød ind udefra om natten og tog pengene." },
    { id: "key", label: "Gik ind ad bagdøren lørdag aften med sin egen nøgle og personalekoden, tog nøglen bag melsækkene og tømte kassen." },
    { id: "daytime", label: "Tog pengene lørdag eftermiddag, mens Ida talte op." },
    { id: "miscount", label: "Pengene kom aldrig i kassen – Ida talte forkert." },
  ],
  questions: [
    {
      id: "when",
      title: "Hvornår forsvandt pengene?",
      short: "Tidspunkt",
      options: [
        { id: "sat-day", label: "Lørdag mellem kl. 13 og 14, mens butikken var åben" },
        { id: "sat-evening", label: "Lørdag aften mellem kl. 21:11 og 21:18" },
        { id: "night", label: "Natten til søndag mellem kl. 00 og 05" },
        { id: "sun-morning", label: "Søndag morgen, efter at Ida var kommet" },
      ],
    },
  ],
};
