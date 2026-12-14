import type { CaseMeta, CaseOverview, CrimeScene, ReportForm, Victim } from "@/types/case";

export const meta: CaseMeta = {
  id: "case-001",
  number: "SAG 001",
  police: "Nordsjællands Politi",
  journal: "NSJ-2026-11-0417",
  profile: {
    initialTheory: "indbrud",
    deception: "iscenesat indbrud",
    culpritRelation: "forretningspartner",
    motiveKind: "skjule økonomisk svindel",
    decisiveKind: "alarmlog",
    obviousSuspect: "uskyldig, lyver om faderskab",
    setting: "villa, Hellerup",
  },
  title: "Den sidste nat",
  crimeType: "Drab",
  date: "6.–7. november 2026",
  location: "Kystlunden 4, Hellerup",
  difficulty: 3,
  difficultyLabel: "Øvet",
  cover: "cover",
  tagline:
    "En velhavende rederidirektør findes død i sit arbejdsværelse. Terrassedøren er knust, og pengeskabet står åbent. Det ligner et indbrud. Men flere detaljer passer ikke sammen.",
  estimatedTime: "60–120 min",
};

export const overview: CaseOverview = {
  task: "Du er efterforsker i en drabssag. Politiet tror, det var et indbrud, der gik galt. Din chef er ikke overbevist.",
  suspectsIntro: "Fire personer stod Henrik Vedel nær og havde mulighed eller grund. Profilerne opdateres, efterhånden som du finder nye oplysninger.",
  briefingFrom: "Vicepolitiinspektør Lene Thorsen — Nordsjællands Politi, Afdeling for Personfarlig Kriminalitet",
  briefing: [
    "Lørdag den 7. november kl. 08.44 ringede Camilla Vedel 1-1-2 og meddelte, at hun havde fundet sin mand, Henrik Vedel (61), død i arbejdsværelset i parrets villa i Kystlunden ved Strandvejen i Hellerup.",
    "Den første patrulje fandt en knust rude i terrassedøren, et åbent pengeskab og et gennemrodet skrivebord. Tre armbåndsure mangler fra pengeskabet. Patruljerapporten klassificerer hændelsen som et indbrud, der er eskaleret.",
    "Jeg er ikke overbevist. Intet andet af værdi er rørt, computeren står stadig på skrivebordet, og de personer, der stod Henrik Vedel nærmest, havde alle noget at vinde – eller noget at skjule. Du har den fulde sagsmappe: kriminalteknik, obduktion, teledata og de første forklaringer.",
    "Afhør de fire personer af interesse, byg din teori på tavlen, og indsend din slutrapport, når du kan bevise, hvem der gjorde det – og hvordan. Lad være med at gætte. Anklagemyndigheden vil have beviser.",
  ],
  objectives: [
    { text: "Fastlæg det præcise dødstidspunkt.", done: { requires: ["viewed:e-smartwatch", "viewed:d-autopsy"] } },
    { text: "Afgør, om indbruddet er ægte.", done: { requires: ["viewed:d-forensic", "viewed:e-terrace"] } },
    { text: "Efterprøv eller bryd alibiet for hver person af interesse.", done: "interviews" },
    { text: "Identificér gerningspersonen, motivet og fremgangsmåden – og de beviser, der dokumenterer det.", done: "closed" },
  ],
  keyFacts: [
    ["Journalnummer", "NSJ-2026-11-0417"],
    ["Afdøde", "Henrik Vedel, 61 år"],
    ["Fundet", "Lør. 7. nov. 2026, kl. 08.44"],
    ["Findested", "Arbejdsværelse, stueetagen"],
    ["Anmelder", "Camilla Vedel (ægtefælle)"],
    ["Foreløbig klassifikation", "Indbrud / manddrab"],
  ],
};

export const victim: Victim = {
  name: "Henrik Vedel",
  age: 61,
  portrait: "henrik",
  personal: [
    ["Født", "14. marts 1965, Esbjerg"],
    ["Stilling", "Stifter og adm. direktør, Vedel Maritime A/S"],
    ["Bopæl", "Kystlunden 4, 2900 Hellerup"],
    ["Civilstand", "Gift med Camilla Vedel (2014)"],
    ["Børn", "Mikkel Vedel (27), fra første ægteskab"],
    ["Højde / vægt", "182 cm / 88 kg"],
  ],
  background: [
    "Stiftede Vedel Maritime i 1998 med to befragtede skibe. I dag håndterer selskabet havnelogistik og speditionsopgaver fra hovedkontoret i Nordhavn og har 340 ansatte.",
    "Hans første hustru, Anne Vedel, døde i 2011. Han giftede sig med Camilla (født Strand), tidligere galleriansvarlig, i 2014.",
    "Beskrives af kolleger som omhyggelig, privat og kompromisløs over for uærlighed. Han ejede 88 % af Vedel Maritime; økonomidirektør Jonas Brandt ejer de resterende 12 %.",
    "Protektor for Havnens Børnefond, hvis efterårsgalla Camilla var vært for den aften, han døde. Han meldte afbud samme eftermiddag.",
  ],
  lastKnown: [
    "16:31 — Ringer til Camilla og siger, at han har migræne og springer gallaen over.",
    "18:52 — Printer et dokument på 14 sider på printeren i arbejdsværelset.",
    "21:05–21:35 — Får besøg af en yngre mand. Naboen hører hævede stemmer.",
    "21:52 — Sender en sms til Mikkel.",
  ],
  causeOfDeath: "Stumpt traume mod baghovedet (to slag).",
  foundBy: "Camilla Vedel, lørdag den 7. november ca. kl. 08.42.",
  linkedItems: ["d-autopsy", "e-smartwatch", "e-study", "d-patrol"],
};

export const scene: CrimeScene = {
  title: "Kystlunden 4",
  photo: { scene: "study", caption: "Oversigtsfoto · arbejdsværelset (E-01)" },
  plan: {
    title: "Plantegning – stueetage",
    shapes: [
      { kind: "wall", x: 30, y: 30, w: 540, h: 230 },
      { kind: "room", x: 40, y: 40, w: 170, h: 90, label: "KØKKEN" },
      { kind: "room", x: 210, y: 40, w: 110, h: 210, label: "STUE" },
      { kind: "outdoor", x: 30, y: 270, w: 540, h: 100, label: "HAVE · MOD ØRESUND" },
      { kind: "door", x: 20, y: 180, w: 12, h: 40, label: "HOVEDDØR" },
    ],
    zones: {
      study: { x: 330, y: 40, w: 230, h: 170 },
      terrace: { x: 330, y: 210, w: 230, h: 40, dashed: true },
      safe: { x: 470, y: 50, w: 80, h: 50, dashed: true },
      desk: { x: 370, y: 110, w: 120, h: 60, dashed: true },
      hall: { x: 40, y: 140, w: 170, h: 110 },
    },
    points: [{ x: 265, y: 175 }, { x: 500, y: 160, label: "1" }],
  },
  address: "Kystlunden 4, 2900 Hellerup — fritliggende villa i to plan med have ned mod Øresund.",
  description: [
    "Afdøde blev fundet liggende på maven på gulvet i arbejdsværelset i stueetagen, mellem skrivebordet og bogreolen. Skrivebordsstolen var skubbet tilbage. Skrivebordsskufferne var trukket ud, og papirer lå spredt.",
    "Arbejdsværelset har en glasdør ud til haveterrassen. En rude ved håndtaget var knust, og døren blev fundet ulåst. Vægpengeskabet bag skrivebordet stod åbent uden tegn på opbrud.",
    "Hoveddøren var låst (selvlåsende). Tyverialarmen var tilkoblet i tilstanden 'Ude', da Camilla Vedel kom hjem og frakoblede den.",
  ],
  zones: [
    {
      id: "study",
      name: "Arbejdsværelse",
      description: "Afdødes placering, skrivebord, to glas på sidebordet, delvist skoaftryk på parketgulvet.",
      items: ["e-study", "e-glasses", "e-shoeprint", "e-shelf"],
      markers: ["1 — Afdøde", "2 — Sidebord / glas", "3 — Skoaftryk", "4 — Bogreol"],
    },
    {
      id: "terrace",
      name: "Terrassedør",
      description: "Knust rude ved håndtaget. Glassets fordeling er dokumenteret af kriminalteknikerne.",
      items: ["e-terrace"],
      markers: ["5 — Knust rude", "6 — Glas på terrassefliserne"],
    },
    {
      id: "safe",
      name: "Vægpengeskab",
      description: "Åbent. Urbakkerne er tomme. Dokumenter ligger stadig i skabet.",
      items: ["e-safe", "e-insurance"],
      markers: ["7 — Pengeskab"],
    },
    {
      id: "desk",
      name: "Skrivebord og skuffer",
      description: "Skufferne er trukket ud. En aflåst nederste skuffe er urørt.",
      items: ["e-paternity", "e-lawyer"],
      markers: ["8 — Aflåst skuffe"],
    },
    {
      id: "hall",
      name: "Entré",
      description: "Alarmpanel, antik kommode, stuen med ét brugt glas.",
      items: ["e-bureau", "e-alarmlog"],
      markers: ["9 — Kommode", "10 — Alarmpanel"],
    },
  ],
};

export const report: ReportForm = {
  maxSupportingEvidence: 5,
  motives: [
    { id: "inheritance", label: "At sikre en arv, før testamentet blev ændret" },
    { id: "insurance", label: "At få udbetalt livsforsikringen" },
    { id: "debt", label: "Desperation efter at være blevet nægtet penge til spillegæld" },
    { id: "embezzlement", label: "At forhindre afdøde i at afsløre økonomisk svindel i virksomheden" },
    { id: "affair", label: "Jalousi eller en skjult affære" },
    { id: "paternity", label: "Vrede over et skjult faderskab" },
    { id: "robbery", label: "Tyveri af værdigenstande (urene)" },
  ],
  methods: [
    {
      id: "intruder",
      label:
        "En indbrudstyv knuste terrassedørens rude efter midnat, mens huset sov. Henrik Vedel blev vækket af støjen, overraskede tyven i arbejdsværelset og blev slået ned, før tyven tømte pengeskabet og flygtede gennem haven.",
    },
    {
      id: "argument",
      label:
        "Henrik Vedel blev slået ned under et ophedet skænderi om penge omkring kl. 21.20. Gerningspersonen tog kontanter og ure, knuste ruden, så det lignede et indbrud, og kørte fra stedet.",
    },
    {
      id: "staged-visitor",
      label:
        "En besøgende, som Henrik Vedel selv havde inviteret, blev lukket ind og slog ham ned bagfra med bronzestatuetten i arbejdsværelset. Bagefter blev ruden knust indefra for at iscenesætte et indbrud, og alarmen blev tilkoblet med en andens kode for at lede mistanken væk.",
    },
    {
      id: "key-night",
      label:
        "En person med egen nøgle og alarmkode lukkede sig ind i løbet af natten, slog Henrik Vedel ned i arbejdsværelset og knuste ruden for at skjule, at vedkommende havde adgang til huset. Alarmen blev tilkoblet igen på vej ud.",
    },
    {
      id: "poison",
      label:
        "Henrik Vedels whisky var tilsat et bedøvende middel af en gæst, han kendte. Da han mistede bevidstheden, blev han slået ned, og gæsten tørrede sit glas af og iscenesatte et indbrud, før vedkommende forlod huset.",
    },
  ],
  questions: [
    {
      id: "time",
      short: "Dødstidspunkt",
      title: "Hvornår døde Henrik Vedel?",
      hint: "Obduktionens interval er bredt. Findes der mere præcise data?",
      options: [
        { id: "t2120", label: "Omkring kl. 21.20 – under skænderiet, naboen hørte" },
        { id: "t2250", label: "Mellem kl. 22.49 og 22.52" },
        { id: "t2301", label: "Omkring kl. 23.01 – da alarmen blev tilkoblet" },
        { id: "t0100", label: "Efter midnat – mellem kl. 00.30 og 03.00" },
      ],
    },
    {
      id: "exit",
      short: "Flugtvej",
      title: "Hvordan forlod gerningspersonen huset?",
      options: [
        { id: "terrace", label: "Gennem den knuste terrassedør og ud gennem haven" },
        { id: "front", label: "Ud ad hoveddøren efter at have tilkoblet alarmen i entréen" },
        { id: "garage", label: "Gennem garagen med nøglen fra nøgleboksen" },
        { id: "stayed", label: "Gerningspersonen forlod først huset lørdag morgen" },
      ],
    },
  ],
};
