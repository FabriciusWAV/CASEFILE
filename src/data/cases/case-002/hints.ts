import type { CaseHint } from "@/types/case";

/** Hints follow the intended path in order. They point at material and questions, never at the culprit. */
export const hints: CaseHint[] = [
  {
    id: "h-accident",
    title: "Var det en ulykke?",
    done: { requires: ["viewed:d-autopsy", "viewed:d-quay"] },
    nudge: "Patruljen tror på en ulykke. Hvad siger dem, der har undersøgt liget og stedet, han skulle være faldet fra?",
    concrete: "Læs D-02 (obduktionen) og D-03 (undersøgelsen af kajen ved Toldbodgade). Læg mærke til, hvad der sidder i såret – og hvad kajen er lavet af.",
  },
  {
    id: "h-wood",
    title: "Hvor kommer splinterne fra?",
    done: { requires: ["viewed:e-splinters", "viewed:e-hydro"] },
    nudge: "Skaden i baghovedet passer ikke til nogen af kajerne. Hvad fortæller laboratoriet og strømmen om, hvor han gik i vandet?",
    concrete: "Åbn E-03 (træsplinter og plantedele) og E-04 (strømforhold). Hvilken slags sted har tjæret egetræ og ferskvandsplanter?",
  },
  {
    id: "h-phone",
    title: "Hvor var telefonen?",
    done: { requires: ["viewed:e-telco-jesper", "viewed:d-mast"] },
    nudge: "Telefonen er væk, men den efterlod spor. Hvilke master brugte den – og hvor ligger de?",
    concrete: "Læs E-08 (afdødes teledata) sammen med D-06 (mastoversigten), og find masterne på kortet. Se især på tidspunkterne efter kl. 01.",
  },
  {
    id: "h-sms",
    title: "Er den sidste sms ægte?",
    done: { requires: ["viewed:e-sms-maria", "asked:maria.style"] },
    nudge: "Nogen skrev fra Jespers telefon kl. 01:47. Var det ham?",
    concrete: "Spørg Maria »Hørte du mere fra ham efter opkaldet?«, åbn E-20 (sms-tråden), og spørg hende derefter, om sms'en lyder som Jesper.",
  },
  {
    id: "h-jetty",
    title: "Find stedet",
    done: { requires: ["viewed:d-jetty"] },
    nudge: "Du ved nu, hvilken slags sted du leder efter, og hvor telefonen var omkring kl. 01:20. Teknikerne har gået åen igennem.",
    concrete: "Når du har set både E-03 og E-08, åbner D-08 (undersøgelsen af træbroerne opstrøms) under Dokumenter. Find Kanobroen på kortet.",
  },
  {
    id: "h-car",
    title: "Hvordan kom han derud?",
    done: { requires: ["viewed:e-phus-log", "viewed:e-cctv-pickup", "viewed:d-vehicles"] },
    nudge: "Kanobroen ligger over en halv times gang fra restauranten. Nogen må have kørt ham. Hvem havde en bil i nærheden?",
    concrete: "Spørg Sara Holm og Nikolaj Kragh, hvordan de kom hjem. Det åbner E-11 (P-husets log) og E-12 (facadekameraet). Sammenlign nummerpladerne med D-05.",
  },
  {
    id: "h-lies",
    title: "Hvem lyver – og hvorfor?",
    done: { requires: ["maria_drove", "nikolaj_drunk", "sara_pickup"] },
    nudge: "Flere personer har løjet om natten. Ikke alle løgne skjuler et drab. Konfrontér dem med det, du har fundet.",
    concrete: "Konfrontér Maria med opkaldene kl. 01:19 og 01:23, Nikolaj med taxaen og P-huset, og Sara med P-huset og facadekameraet.",
  },
  {
    id: "h-masts",
    title: "Hvem var ved masterne?",
    done: { requires: ["viewed:e-telco-sara", "viewed:e-car-sara"] },
    nudge: "To telefoner fulgtes ad den nat. Og en bil har været et sted, føreren ikke vil vedkende sig.",
    concrete: "Åbn E-13 (Sara Holms teledata) og E-23 (undersøgelsen af hendes bil), og sammenlign med E-08 og D-08.",
  },
  {
    id: "h-final",
    title: "Saml sagen",
    nudge: "Du skal kunne svare på hvem, hvorfor, hvor, hvornår – og om nogen hjalp. Find motivet, og tjek hver persons alibi på kortet.",
    concrete: "Spørg Sara om sms'erne (åbner E-22, iCloud). Udfyld rapporten: Opkaldet kl. 01:19 blev afvist, kl. 01:23 ringede ud – det fastlægger tidspunktet. Kortets alibi-visning viser, hvem der var hvor.",
  },
];
