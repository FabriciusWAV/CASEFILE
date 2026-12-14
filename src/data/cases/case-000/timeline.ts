import type { TimelineEvent } from "@/types/case";

/** Events without conditions appear once one of their sources has been viewed. */
export const timeline: TimelineEvent[] = [
  { id: "t01", at: "2026-11-28T14:10", title: "Ida tæller kassen op: 8.400 kr.", detail: "Pengene lægges i pengekassen på kontoret.", category: "Fund", kind: "verified", people: [], sources: ["e-count"] },
  { id: "t02", at: "2026-11-28T14:22", title: "Ida låser og slår alarmen til", detail: "Med sin egen ejerkode.", category: "Teknik", kind: "verified", people: [], sources: ["d-alarm"] },
  { id: "t03", at: "2026-11-28T20:30", title: "Mads: »Kom til festen i Dalum«", detail: "Ved halv ni-tiden, cyklede hjem efter midnat.", category: "Bevægelse", kind: "claim", people: ["mads"], sources: [], requires: ["asked:mads.night"] },
  { id: "t04", at: "2026-11-28T20:45", title: "Videoopkald hos Lene og Torben", detail: "Med Lenes søster i Aarhus til ca. 21:40. Bekræftet af søsteren og opkaldsloggen.", category: "Kommunikation", kind: "verified", people: ["lene"], sources: ["d-lene-husband"] },
  { id: "t05", at: "2026-11-28T21:00", title: "Kasper: »Hjemme i Bolbro hele aftenen«", detail: "I seng ved ni-tiden.", category: "Bevægelse", kind: "claim", people: ["kasper"], sources: [], requires: ["asked:kasper.night"] },
  { id: "t06", at: "2026-11-28T21:06", title: "Mads' første billede fra festen", detail: "Placering: Dalum.", category: "Fund", kind: "verified", people: ["mads"], sources: ["e-snap"] },
  { id: "t07", at: "2026-11-28T21:09", title: "Mand i orange jakke går ind ad porten", detail: "Kioskens kamera. Han trækker en cykel.", category: "Overvågning", kind: "verified", people: [], sources: ["e-kiosk-cam"] },
  { id: "t08", at: "2026-11-28T21:11", title: "Alarmen slås fra med personalekoden", detail: "Koden er fælles for de tre ansatte.", category: "Teknik", kind: "verified", people: ["kasper", "mads", "lene"], sources: ["d-alarm"] },
  { id: "t09", at: "2026-11-28T21:18", title: "Alarmen slås til igen med personalekoden", detail: "Syv minutter efter.", category: "Teknik", kind: "verified", people: ["kasper", "mads", "lene"], sources: ["d-alarm"] },
  { id: "t10", at: "2026-11-28T21:20", title: "Manden kommer ud med en pose og cykler mod vest", detail: "Ansigtet ses tydeligt i gadelyset.", category: "Overvågning", kind: "verified", people: [], sources: ["e-kiosk-cam"] },
  { id: "t11", at: "2026-11-28T21:20", title: "Mads' andet billede fra festen", detail: "Placering: Dalum.", category: "Fund", kind: "verified", people: ["mads"], sources: ["e-snap"] },
  { id: "t12", at: "2026-11-29T06:02", title: "Ida slår alarmen fra og åbner", detail: "Med sin ejerkode.", category: "Teknik", kind: "verified", people: [], sources: ["d-alarm"] },
  { id: "t13", at: "2026-11-29T06:25", title: "Ida finder pengekassen tom", detail: "Anmelder tyveriet kl. 06:40.", category: "Fund", kind: "verified", people: [], sources: ["d-report", "e-office"] },
  { id: "t14", at: "2026-11-29T10:14", title: "8.000 kr. i sedler sat ind på Kaspers konto", detail: "Sendt videre kl. 10:31.", category: "Fund", kind: "verified", people: ["kasper"], sources: ["e-deposit"] },
];
