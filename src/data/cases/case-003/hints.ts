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
    nudge: "Louise siger, at han altid filmer solnedgangen til hende. Og teledata viser en stor upload kl. 18.32.",
    concrete: "Åbn E-05, tryk på Fotos og afspil videoen fra kl. 18.31. Tryk på ⓘ for at se, hvor den er optaget. Læs også beskederne – især til Louise, Anders og Kim.",
  },
  {
    id: "h-alibi",
    title: "Var de virkelig alle fire i huset?",
    done: { requires: ["found:terrace-video"] },
    nudge: "Vennerne fortæller præcis den samme historie. Spørg dem om aftenen – og om deres telefoner. Gruppechatten siger ikke, hvem der gjorde hvad; billeder gør.",
    concrete: "Spørg Thomas »Hvad skete der lørdag aften?« og derefter om billeder og beskeder. Åbn E-06 og afspil videoen fra terrassen kl. 18.24. Hvem er med, hvem mangler, og hvilken bil står i indkørslen?",
  },
  {
    id: "h-lie",
    title: "Bryd den fælles forklaring",
    done: { requires: ["group_lie"] },
    nudge: "Én video er ikke nok til at få dem til at bryde aftalen. Nogen i gruppen har skrevet om den til en udenforstående. Hvem ville ringe til politiet lørdag aften?",
    concrete: "Spørg Emil, hvorfor de ventede, se hans telefon (E-08) og spørg ham om beskeden til Ditte. Han indrømmer en aftale, men ikke hvad. Konfrontér derefter Thomas med både hans video fra kl. 18.24 og Emils besked.",
  },
  {
    id: "h-anders",
    title: "Hvor var Anders?",
    done: { requires: ["viewed:e-telco-anders", "viewed:e-receipt", "found:anders-steps"] },
    nudge: "En øltur til Løkken tager ikke en time og et kvarter. Hvad siger hans telefon – og hvad blev der egentlig købt?",
    concrete: "Spørg Anders, hvor han var. Læs E-12 (teledata) med D-05 (mastoversigten): Hvor var telefonen 18.28–18.52, og hvorfra blev hans 👍 i gruppechatten kl. 19.09 sendt? Sammenhold E-13 (kvitteringen) med ønskerne i gruppechatten. Bed om hans telefon (E-09) og åbn Sundhed.",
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
    nudge: "Kim truede Rasmus og skrev, at han ville tage derud. Louise arver en forsikring. Kan de have været ved bunkeren fra kl. 18.31 til 18.47?",
    concrete: "Spørg Kim og Louise, hvor de var lørdag aften. Læs D-11 og D-10, og se afstandene på kortet. Hvor længe rygepausen end varede: Se på bonsene og Kims teledata (E-16).",
  },
  {
    id: "h-search",
    title: "Find Rasmus",
    done: { requires: ["viewed:d-dogsearch"] },
    nudge: "Videoen fortæller, hvor Rasmus stod. Masterne og skridttælleren fortæller, hvem der var i klitterne. Har nogen søgt dér?",
    concrete: "Når du har set analysen af den sidste video (E-11), Anders' teledata (E-12) og hans skridt og etager i E-09, åbner D-07 (ligsøgningen ved bunkeren).",
  },
  {
    id: "h-final",
    title: "Saml sagen",
    nudge: "Du skal kunne svare på hvem, hvorfor og hvordan – hvornår det skete, og hvem der dækkede over det.",
    concrete: "Konfrontér Anders med fundet. Rasmus' video kl. 18.31 er det sidste livstegn, og telefonen forsvinder 18:47. Tænk over, hvem der faktisk løj for politiet – og hvorfor.",
  },
];
