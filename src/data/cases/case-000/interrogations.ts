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
          { by: "suspect", text: "Jeg har ikke været her siden. Jeg skulle først møde igen søndag kl. seks, men så var I her jo." },
        ],
      },
      {
        id: "mads.night",
        text: "Hvor var du lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Til fest hos min ven Oliver i Dalum. Jeg kom ved halv ni-tiden og cyklede hjem efter midnat." },
          { by: "suspect", text: "Jeg lagde billeder på min story hele aftenen. Du må gerne se dem." },
        ],
        leadNote: "Mads har udleveret sine billeder fra festen (E-04).",
      },
      {
        id: "mads.money",
        text: "Vi har hørt, at du skylder penge?",
        category: "Relation",
        answer: [
          { by: "note", text: "Han rødmer." },
          { by: "suspect", text: "Ja, okay. Min telefon. Jeg købte den på afbetaling og har ikke betalt i tre måneder. Det er 6.200 kr." },
          { by: "suspect", text: "Men jeg har aldrig taget noget her. Aldrig. Mine forældre har sagt, de hjælper mig." },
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
    intro: "Kasper Lund kommer direkte fra ovnen med mel på armene. Han er venlig og hjælpsom og spørger, om han kan gøre noget for Ida.",
    questions: [
      {
        id: "kasper.work",
        text: "Hvornår var du sidst på arbejde?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Lørdag fra halv fire om morgenen til ved elleve-tiden. Så tog jeg hjem og sov." },
          { by: "suspect", text: "Søndag har jeg fri – det er Ida, der bager om søndagen. Jeg hørte det først, da hun ringede." },
        ],
      },
      {
        id: "kasper.night",
        text: "Hvor var du lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Hjemme i Bolbro. Hele aftenen. Jeg så en film og gik i seng ved ni-tiden. Jeg er altid smadret efter en uge med natarbejde." },
          { by: "note", text: "Han svarer hurtigt og ser dig lige i øjnene." },
        ],
      },
      {
        id: "kasper.jacket",
        text: "Er det din orange jakke på kioskens kamera?",
        category: "Konfrontation",
        requires: ["viewed:e-kiosk-cam", "viewed:e-staff-photo", "asked:kasper.night"],
        answer: [
          { by: "note", text: "Han ser på stillbilledet fra kl. 21:20 i lang tid." },
          { by: "suspect", text: "Der er mange, der har sådan en jakke. Den er fra byggemarkedet." },
          { by: "detective", text: "Ansigtet ses tydeligt. Og alarmen blev slået fra med personalekoden kl. 21:11." },
          { by: "note", text: "Han lægger hænderne over ansigtet." },
          { by: "suspect", text: "Okay. Det er mig. Jeg tog pengene. Jeg skulle bruge dem inden mandag – ellers kom de efter mig. Jeg ville betale det hele tilbage, før Ida opdagede noget." },
        ],
        setsFlags: ["kasper_confessed"],
        leadNote: "Kasper har tilstået.",
      },
      {
        id: "kasper.money",
        text: "Hvem skylder du penge?",
        category: "Beviser",
        requiresAny: ["kasper_confessed", "viewed:e-advance"],
        answer: [
          { by: "suspect", text: "En fyr, jeg har spillet poker med. Jeg tabte 8.000 på en aften i oktober. Jeg bad Ida om forskud to gange, men hun sagde nej." },
          { by: "suspect", text: "I må godt se min konto. Jeg satte pengene ind søndag og sendte dem videre med det samme." },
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
          { by: "suspect", text: "Torsdag. Jeg arbejder tirsdag og torsdag. Jeg har ikke været her i weekenden." },
        ],
      },
      {
        id: "lene.night",
        text: "Hvor var du lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Hjemme i Hunderup med min mand, Torben. Vi spiste og ringede til min søster over video. Spørg ham bare." },
        ],
        leadNote: "Lenes mand er afhørt (D-04).",
      },
      {
        id: "lene.money",
        text: "Har nogen af de ansatte haft brug for penge?",
        category: "Relation",
        answer: [
          { by: "note", text: "Hun tøver." },
          { by: "suspect", text: "Jeg kan godt lide ham, så det er ikke rart at sige. Men Kasper har bedt om forskud på lønnen to gange på en måned. 8.000 kr. hver gang. Ida sagde nej." },
          { by: "suspect", text: "Jeg kan vise dig mailen." },
        ],
        leadNote: "Lene har udleveret Kaspers mail om forskud (E-05).",
      },
      {
        id: "lene.cash",
        text: "Hvem vidste, at der lå mange penge i kassen?",
        category: "Beviser",
        answer: [
          { by: "suspect", text: "Alle, der har arbejdet her bare et par uger. Ida sætter altid weekendens penge i banken om mandagen." },
        ],
      },
    ],
  },
];
