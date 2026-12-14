import type { CaseHint } from "@/types/case";

/** Hints follow the intended path in order. They point at material and questions, never at the culprit. */
export const hints: CaseHint[] = [
  {
    id: "h-start",
    title: "Hvad ved vi om Rasmus' sidste aften?",
    done: { requires: ["viewed:d-louise", "viewed:e-telco-rasmus"] },
    nudge: "Rasmus' telefon er væk. Men den kan have efterladt spor – og nogen kender koden til hans sky.",
    concrete: "Læs D-03 (Louises forklaring) og E-04 (teledata fra Rasmus' telefon). Så åbner E-05, spejlingen af hans iCloud.",
  },
  {
    id: "h-cloud",
    title: "Gennemsøg Rasmus' telefon",
    done: { requires: ["found:last-video"] },
    nudge: "Louise siger, at han altid filmer solnedgangen til hende. Og teledata viser en stor upload kl. 18:32.",
    concrete: "Åbn E-05, tryk på Fotos og afspil videoen fra kl. 18:31. Tryk på ⓘ for at se, hvor den er optaget. Læs også beskederne – især til Louise, Anders og Kim.",
  },
  {
    id: "h-alibi",
    title: "Var de virkelig alle fire i huset?",
    done: { requires: ["found:terrace-video"] },
    nudge: "Vennerne fortæller præcis den samme historie. Spørg dem om aftenen – og om deres telefoner.",
    concrete: "Spørg Thomas »Hvad skete der lørdag aften?« og derefter om billeder og beskeder. Åbn E-06, gruppechatten og videoen fra terrassen kl. 18:24. Hvem mangler, og hvilken bil står i indkørslen?",
  },
  {
    id: "h-lie",
    title: "Bryd den fælles forklaring",
    done: { requires: ["group_lie"] },
    nudge: "Nogen i gruppen har det dårligt med det, de har aftalt. Hvem ville ringe til politiet lørdag aften?",
    concrete: "Konfrontér Thomas med videoen fra terrassen – eller spørg Emil, hvorfor de ventede, se hans telefon (E-08) og spørg ham om beskeden til Ditte.",
  },
  {
    id: "h-anders",
    title: "Hvor var Anders?",
    done: { requires: ["viewed:e-telco-anders", "viewed:e-receipt", "found:anders-steps"] },
    nudge: "En øltur til Løkken tager ikke en time og et kvarter. Hvad siger hans telefon?",
    concrete: "Spørg Anders, hvor han var. Læs E-12 (teledata) med D-05 (mastoversigten) og E-13 (kvitteringen). Bed om hans telefon (E-09) og åbn Sundhed.",
  },
  {
    id: "h-motive",
    title: "Hvad ville Rasmus »rydde op i«?",
    done: { requires: ["viewed:d-hitrun"] },
    nudge: "Rasmus skrev til tre personer om noget, der skete i 2024. Én af dem leder stadig efter svar.",
    concrete: "Læs Rasmus' samtaler med Louise, Anders og Kim i E-05. Det åbner D-06 (den gamle flugtbilistsag). Spørg derefter Louise og Anders om det.",
  },
  {
    id: "h-others",
    title: "Kunne det være nogen udefra?",
    done: { requires: ["viewed:d-kim-alibi", "viewed:d-louise-shift"] },
    nudge: "Kim truede Rasmus, og Louise arver en forsikring. Kan de have været ved bunkeren kl. 18:31?",
    concrete: "Spørg Kim og Louise, hvor de var lørdag aften. Læs D-11 og D-10, og se afstandene på kortet.",
  },
  {
    id: "h-search",
    title: "Find Rasmus",
    done: { requires: ["viewed:d-dogsearch"] },
    nudge: "Videoen fortæller, hvor Rasmus stod. Telefonen fortæller, hvem der gik op ad klitten. Har nogen søgt dér?",
    concrete: "Når du har set analysen af den sidste video (E-11) og Anders' skridt og etager i E-09, åbner D-07 (ligsøgningen ved bunkeren).",
  },
  {
    id: "h-final",
    title: "Saml sagen",
    nudge: "Du skal kunne svare på hvem, hvorfor og hvordan – hvornår det skete, og hvem der dækkede over det.",
    concrete: "Konfrontér Anders med fundet. Rasmus' video kl. 18:31 er det sidste livstegn, og telefonen forsvinder 18:47. Tænk over, hvem der faktisk løj for politiet – og hvorfor.",
  },
];
