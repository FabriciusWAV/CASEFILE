import type { CaseSolution } from "@/types/case";

/** THE FIXED TRUTH OF THE PRACTICE CASE. Loaded only after the report has been submitted. */
const solution: CaseSolution = {
  culpritId: "kasper",
  motiveId: "gambling",
  methodId: "key",
  answers: { when: "sat-evening" },
  decisiveItemIds: ["e-kiosk-cam"],
  keyItemIds: ["d-alarm", "e-kiosk-cam", "e-staff-photo", "e-snap", "d-lene-husband", "e-advance", "e-deposit"],
  keyItemNotes: {
    "d-alarm": "Alarmen var slået fra kl. 21:11–21:18 med personalekoden. Det var en af de tre ansatte.",
    "e-kiosk-cam": "Kioskens kamera viser en mand i orange jakke ved porten fra 21:09 til 21:20 – lige omkring alarmens syv minutter.",
    "e-staff-photo": "Personalefotoet viser, at Kasper går med netop den orange jakke.",
    "e-snap": "Mads var i Dalum kl. 21:06 og 21:20. På cykel kunne han ikke nå bageriet og tilbage på 14 minutter.",
    "d-lene-husband": "Lene var i videoopkald med sin søster hele tiden fra 20:45 til 21:40.",
    "e-advance": "Kasper bad to gange om 8.000 kr. i forskud og fik nej.",
    "e-deposit": "Søndag satte Kasper 8.000 kr. i sedler ind – de samme sedler som manglede – og sendte dem videre til sin pokergæld.",
  },
  headline: "Bagersvend Kasper Lund tog 8.400 kr. fra pengekassen lørdag aften for at betale en spillegæld.",
  summary: [
    "Kasper Lund skyldte 8.000 kr. fra et pokerspil og skulle betale inden mandag. Ida havde to gange sagt nej til at give ham forskud på lønnen.",
    "Lørdag kl. 21:09 cyklede han til bageriet, gik ind ad porten og bagdøren med sin egen nøgle og slog alarmen fra med personalekoden. Han tog nøglen bag melsækkene, tømte pengekassen og slog alarmen til igen kl. 21:18.",
    "Han sagde, at han havde været hjemme hele aftenen. Men kioskens kamera fangede ham i hans orange arbejdsjakke, og søndag satte han 8.000 kr. ind på sin konto.",
  ],
  reconstructionTitle: "Rekonstruktion – lørdag 28. november",
  reconstruction: [
    { time: "14:10", text: "Ida tæller kassen op: 8.400 kr." },
    { time: "14:22", text: "Ida låser og slår alarmen til." },
    { time: "21:09", text: "Kasper går ind ad porten til gården." },
    { time: "21:11", text: "Han slår alarmen fra med personalekoden." },
    { time: "21:11–21:18", text: "Han tager nøglen bag melsækkene og tømmer pengekassen." },
    { time: "21:18", text: "Han slår alarmen til igen." },
    { time: "21:20", text: "Kasper cykler væk med pengene i en pose." },
    { time: "Søn. 10:14", text: "8.000 kr. sættes ind på hans konto og sendes videre." },
  ],
  cleared: {
    mads: "Mads skyldte penge og var det oplagte bud – men han talte sandt. Hans billeder viser, at han var til fest i Dalum kl. 21:06 og 21:20, og uden bil kunne han ikke nå frem og tilbage.",
    lene: "Lene var hjemme i Hunderup og i videoopkald med sin søster, mens alarmen var slået fra. Det var hende, der fortalte om Kaspers forskud.",
  },
  twist: "Den, der lignede den skyldige, havde talt sandt hele tiden. Det var den hjælpsomme kollega med det »sikre« alibi, der løj. I de rigtige sager er sporene sværere at finde – men metoden er den samme.",
};

export default solution;
