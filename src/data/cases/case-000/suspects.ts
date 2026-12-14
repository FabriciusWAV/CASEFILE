import type { Suspect } from "@/types/case";

export const suspects: Suspect[] = [
  {
    id: "mads",
    name: "Mads Winther",
    age: 19,
    portrait: "mads",
    role: "Weekend-ekspedient",
    relation: "Ansat i butikken lørdag og søndag siden august.",
    personal: [
      ["Født", "9. juni 2007, Odense"],
      ["Stilling", "Weekend-ekspedient, studerende"],
      ["Bopæl", "Dalum, Odense SV (hos forældrene)"],
      ["Transport", "Cykel – intet kørekort"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Mads læser på HF og arbejder i bageriet i weekenden. Han havde fri lørdag eftermiddag og aften.",
      "Ifølge Ida er han glad og stabil, men glemmer tit at skrive sig på vagtplanen.",
    ],
    motive: "Han skylder 6.200 kr. for en ny telefon, og firmaet har sendt rykkere. Han har fortalt kollegerne, at han er presset.",
    statedAlibi: "Til fest hos en ven i Dalum fra kl. ca. 20:30 til efter midnat.",
    findings: [
      {
        text: "Hans billeder fra festen er taget kl. 21:06 og kl. 21:20 i Dalum.",
        requires: ["viewed:e-snap"],
        sources: ["e-snap"],
      },
      {
        text: "Han har ikke kørekort. Fra Dalum til bageriet er der ca. 4 km – ca. 15–20 minutter på cykel hver vej.",
        requires: ["asked:mads.night"],
        sources: ["d-staff"],
      },
    ],
    contradictions: [],
    linkedItems: ["d-staff", "e-snap", "d-alarm"],
  },
  {
    id: "kasper",
    name: "Kasper Lund",
    age: 27,
    portrait: "kasper",
    role: "Bagersvend",
    relation: "Ansat i bageriet i fire år. Møder kl. 03:30 mandag til lørdag.",
    personal: [
      ["Født", "17. oktober 1999, Svendborg"],
      ["Stilling", "Bagersvend"],
      ["Bopæl", "Bolbro, Odense V"],
      ["Transport", "Cykel"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Kasper har været i bageriet længst af de tre. Ida kalder ham sin højre hånd.",
      "Han kører hver dag på cykel i en orange arbejdsjakke med refleksstriber.",
    ],
    motive: "Ikke kendt ved sagens start.",
    statedAlibi: "Hjemme i lejligheden i Bolbro hele lørdag aften. Gik tidligt i seng ved ni-tiden.",
    findings: [
      {
        text: "Han har to gange på en måned bedt om forskud på 8.000 kr. og fået nej.",
        requires: ["viewed:e-advance"],
        sources: ["e-advance"],
      },
      {
        text: "Han har spillegæld fra pokerspil og skulle betale inden mandag.",
        requiresAny: ["kasper_confessed", "viewed:e-deposit"],
        sources: ["e-deposit"],
      },
      {
        text: "Han har indrømmet, at han tog pengene lørdag aften.",
        requires: ["kasper_confessed"],
      },
    ],
    contradictions: [
      {
        text: "Han siger, han var hjemme hele aftenen. Men kioskens kamera viser en mand i hans orange jakke ved porten kl. 21:09–21:20.",
        requires: ["viewed:e-kiosk-cam", "viewed:e-staff-photo", "asked:kasper.night"],
        sources: ["e-kiosk-cam", "e-staff-photo"],
      },
    ],
    linkedItems: ["d-staff", "e-staff-photo", "e-advance", "e-kiosk-cam", "e-deposit"],
  },
  {
    id: "lene",
    name: "Lene Bjerre",
    age: 45,
    portrait: "lene",
    role: "Bogholder (deltid)",
    relation: "Fører bageriets regnskab og løn to dage om ugen.",
    personal: [
      ["Født", "22. marts 1981, Nyborg"],
      ["Stilling", "Bogholder"],
      ["Bopæl", "Hunderup, Odense M"],
      ["Transport", "Bil"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Lene har ført regnskab for Ida i otte år. Hun har nøgle, så hun kan komme på kontoret uden for åbningstid.",
      "Hun har adgang til alt regnskab og ved, hvad der står i kassen.",
    ],
    motive: "Ikke kendt. Hun kender regnskabet bedre end nogen anden.",
    statedAlibi: "Hjemme i Hunderup med sin mand hele lørdag aften.",
    findings: [
      {
        text: "Hendes mand bekræfter, at de var hjemme. De havde videoopkald med hendes søster fra 20:45 til ca. 21:40 – det viser også opkaldsloggen på hendes telefon.",
        requires: ["viewed:d-lene-husband"],
        sources: ["d-lene-husband"],
      },
    ],
    contradictions: [],
    linkedItems: ["d-staff", "d-lene-husband", "e-advance"],
  },
];
