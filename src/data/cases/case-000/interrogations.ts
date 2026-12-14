import type { Interrogation } from "@/types/case";

/**
 * ØVELSESSAG — interrogations. Short and clear: each answer either confirms an alibi
 * with new material or opens a lead. The most obvious suspect tells the truth.
 */
export const interrogations: Interrogation[] = [
  /* ================================================================ */
  /* MADS WINTHER                                                      */
  /* ================================================================ */
  {
    suspectId: "mads",
    room: "Kontoret bag butikken, Bageriet Kringlen",
    intro: "Mads Winther sidder på en melsæk med hætten trukket op. Han ser nervøs ud – han har tydeligvis hørt, at pengene er væk.",
    questions: [
      {
        id: "mads.work",
        text: "Hvornår var du sidst på arbejde?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Lørdag fra seks til to. Jeg gik, da Ida begyndte at tælle kassen op." },
          { by: "suspect", text: "Jeg har ikke været her siden. Om søndagen møder jeg først kl. syv, og da jeg kom i morges, holdt politibilen allerede i gården." },
        ],
      },
      {
        id: "mads.night",
        text: "Hvor var du lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Til fest hos min ven Oliver i Dalum. Jeg kom ved halv ni-tiden og cyklede hjem lidt over tolv. Jeg skulle jo på arbejde dagen efter." },
          { by: "suspect", text: "Jeg lagde billeder på min story hele aftenen. Du må gerne se dem – og Oliver kan også sige det." },
        ],
        leadNote: "Mads har udleveret sine billeder fra festen (E-04).",
      },
      {
        id: "mads.money",
        text: "Vi har hørt, at du skylder penge?",
        category: "Relation",
        answer: [
          { by: "note", text: "Han rødmer." },
          { by: "suspect", text: "Ja, okay. Min telefon. Jeg købte den på afbetaling og har ikke betalt i tre måneder. Det er 6.200 kr., og de bliver ved med at sende rykkere." },
          { by: "suspect", text: "Men jeg har aldrig taget noget her. Aldrig. Mine forældre har sagt, de hjælper mig. Det er derfor, jeg ikke sagde det med det samme – det ser jo dumt ud lige nu." },
        ],
      },
      {
        id: "mads.code",
        text: "Hvem kender alarmkoden?",
        category: "Beviser",
        requires: ["viewed:d-alarm"],
        answer: [
          { by: "suspect", text: "Vi tre ansatte. Det er den samme kode til os alle sammen. Ida har sin egen." },
          { by: "suspect", text: "Og alle ved, hvor nøglen til skuffen hænger. Det er ikke ligefrem hemmeligt." },
        ],
      },
    ],
  },
  /* ================================================================ */
  /* KASPER LUND                                                       */
  /* ================================================================ */
  {
    suspectId: "kasper",
    room: "Kontoret bag butikken, Bageriet Kringlen",
    intro: "Kasper Lund er cyklet ind til bageriet søndag eftermiddag, efter at Ida ringede til ham. Han er venlig og hjælpsom og spørger flere gange, om han kan gøre noget for hende.",
    questions: [
      {
        id: "kasper.work",
        text: "Hvornår var du sidst på arbejde?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Lørdag fra halv fire om morgenen til ved elleve-tiden. Så tog jeg hjem og sov." },
          { by: "suspect", text: "Søndag har jeg fri – det er Ida, der bager om søndagen. Jeg hørte det først, da hun ringede ved middagstid." },
        ],
      },
      {
        id: "kasper.night",
        text: "Hvor var du lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Hjemme i Bolbro. Hele aftenen. Jeg så lidt fjernsyn og gik i seng ved ni-tiden. Jeg er altid smadret efter en uge, hvor jeg møder halv fire." },
          { by: "note", text: "Han svarer hurtigt og ser dig lige i øjnene." },
          { by: "suspect", text: "Der var ingen andre. Jeg bor alene." },
        ],
      },
      {
        id: "kasper.jacket",
        text: "Er det din orange jakke på kioskens kamera?",
        category: "Konfrontation",
        requires: ["viewed:e-kiosk-cam", "viewed:e-staff-photo", "asked:kasper.night"],
        answer: [
          { by: "note", text: "Han ser på stillbilledet fra kl. 21.20 i lang tid." },
          { by: "suspect", text: "Der er mange, der har sådan en jakke. Den er fra byggemarkedet." },
          { by: "note", text: "Du peger på ansigtet i gadelyset og lægger alarmloggen ved siden af: personalekoden kl. 21.11. Du gør ham opmærksom på, at han nu er sigtet for tyveri og ikke har pligt til at udtale sig." },
          { by: "note", text: "Han lægger hænderne over ansigtet. Der går lang tid." },
          { by: "suspect", text: "Okay. Det er mig. Jeg tog pengene. Jeg skulle bruge dem inden mandag – ellers kom de efter mig." },
          { by: "suspect", text: "Jeg satte 8.000 ind på min konto i formiddags og betalte ham. De sidste fire hundrede ligger derhjemme. Jeg ville betale det hele tilbage, før Ida opdagede noget. Hun må ikke tro, at …" },
          { by: "note", text: "Han kan ikke sige sætningen færdig." },
        ],
        setsFlags: ["kasper_confessed"],
        leadNote: "Kasper er sigtet for tyveri og har tilstået.",
      },
      {
        id: "kasper.money",
        text: "Hvem skylder du penge?",
        category: "Beviser",
        requiresAny: ["kasper_confessed", "viewed:e-advance"],
        answer: [
          { by: "note", text: "Han kigger ned i bordet." },
          { by: "suspect", text: "En fyr, jeg har spillet poker med. Jeg tabte 8.000 på en aften i oktober. Han ville have dem inden mandag, og han er ikke typen, man siger nej til. Jeg bad Ida om forskud to gange, men hun sagde nej." },
          { by: "suspect", text: "Han har fået sine penge nu. I formiddags." },
          { by: "note", text: "Han tøver." },
          { by: "suspect", text: "I må godt se min konto. Så kan I selv se det." },
        ],
        leadNote: "Kasper har givet samtykke til at se sin bankkonto (E-07).",
      },
    ],
  },
  /* ================================================================ */
  /* LENE BJERRE                                                       */
  /* ================================================================ */
  {
    suspectId: "lene",
    room: "Kontoret bag butikken, Bageriet Kringlen",
    intro: "Lene Bjerre har sin bærbare med og har allerede printet lønsedlerne for november. Hun er rolig og saglig.",
    questions: [
      {
        id: "lene.work",
        text: "Hvornår var du sidst på kontoret?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Torsdag. Jeg arbejder tirsdag og torsdag. Jeg har ikke været her i weekenden – jeg har ikke engang været i byen." },
        ],
      },
      {
        id: "lene.night",
        text: "Hvor var du lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Hjemme i Hunderup med min mand, Torben. Vi spiste, og så ringede vi til min søster i Aarhus over video. Det trak ud, som det altid gør. Spørg ham bare." },
        ],
        leadNote: "Lenes mand er afhørt (D-04).",
      },
      {
        id: "lene.money",
        text: "Har nogen af de ansatte haft brug for penge?",
        category: "Relation",
        answer: [
          { by: "note", text: "Hun tøver." },
          { by: "suspect", text: "Jeg kan godt lide ham, så det er ikke rart at sige. Men Kasper har bedt om forskud på lønnen to gange på en måned. 8.000 kr. hver gang. Ida sagde nej – hun giver ikke forskud, det har hun aldrig gjort." },
          { by: "suspect", text: "Jeg kan vise dig mailen." },
        ],
        leadNote: "Lene har udleveret Kaspers mail om forskud (E-05).",
      },
      {
        id: "lene.cash",
        text: "Hvem vidste, at der lå mange penge i kassen?",
        category: "Beviser",
        answer: [
          { by: "suspect", text: "Alle, der har arbejdet her bare et par uger. Ida sætter altid fredagens og lørdagens kontanter i banken om mandagen. Jeg har sagt til hende i årevis, at hun skal have en boks." },
        ],
      },
    ],
  },
];
