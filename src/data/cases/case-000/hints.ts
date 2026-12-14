import type { CaseHint } from "@/types/case";

/** Hints follow the intended path in order. In the practice case they are free. */
export const hints: CaseHint[] = [
  {
    id: "h-when",
    title: "Hvornår forsvandt pengene?",
    done: { requires: ["viewed:d-alarm"] },
    nudge: "Der er ingen indbrudsspor, og alarmen var slået til om morgenen. Hvad registrerer, hvornår nogen kommer ind i bageriet?",
    concrete: "Åbn Dokumenter og læs D-02 (alarmloggen). Se, hvornår alarmen blev slået fra og til – og med hvilken kode.",
  },
  {
    id: "h-talk",
    title: "Tal med de ansatte",
    done: { requires: ["asked:mads.night", "asked:kasper.night", "asked:lene.night"] },
    nudge: "Personalekoden blev brugt lørdag aften. Tre personer kender den. Hvor var de?",
    concrete: "Gå til Afhøringer og spørg alle tre: »Hvor var du lørdag aften?« Deres svar åbner nyt materiale.",
  },
  {
    id: "h-check",
    title: "Tjek forklaringerne",
    done: { requires: ["viewed:e-snap", "viewed:d-lene-husband", "viewed:e-kiosk-cam"] },
    nudge: "To af forklaringerne kan bekræftes. Den tredje kan ikke. Hvad viser det nye materiale?",
    concrete: "Åbn E-04 (Mads' billeder), D-04 (Lenes mand) og E-06 (kioskens kamera). Sammenlign tidspunkterne med alarmloggen kl. 21:11–21:18 – og se på kortet, hvor langt der er fra Dalum til bageriet.",
  },
  {
    id: "h-jacket",
    title: "Hvem er manden ved porten?",
    done: { requires: ["kasper_confessed"] },
    nudge: "Manden på kameraet har noget særligt på. Har du set det før?",
    concrete: "Sammenlign E-06 med E-03 (personalefotoet). Spørg så Kasper: »Er det din orange jakke på kioskens kamera?«",
  },
  {
    id: "h-final",
    title: "Aflever rapporten",
    nudge: "Du ved, hvem og hvornår. Find ud af hvorfor – og vælg de beviser, der viser det.",
    concrete: "Spørg Kasper, hvem han skylder penge (åbner E-07). Udfyld rapporten: Kasper, spillegæld, egen nøgle og personalekode, lørdag kl. 21:11–21:18. Vælg E-06 som afgørende bevis, og understøt med fx D-02, E-03, E-05 og E-07.",
  },
];
