import type { Suspect } from "@/types/case";

export const suspects: Suspect[] = [
  {
    id: "simon",
    name: "Simon Lauridsen",
    age: 30,
    portrait: "simon",
    role: "Ven – slagsmål fredag",
    relation: "Barndomsven. Sloges med Rasmus fredag aften på terrassen.",
    personal: [
      ["Født", "11. januar 1996, Hjørring"],
      ["Stilling", "Tømrer"],
      ["Bopæl", "Hjørring"],
      ["Strafferegister", "Betinget dom for simpel vold, 2019 (bytur)"],
    ],
    background: [
      "Simon er den højrøstede i gruppen. Han fik en betinget dom for et slagsmål på en bytur i 2019.",
      "Fredag kl. 23.40 slog Rasmus ham på terrassen, fordi Simon havde skrevet til Louise i sommer. Simon fik et blåt øje.",
    ],
    motive: "Slagsmålet fredag – og beskederne til Rasmus' kæreste.",
    statedAlibi: "I sommerhuset hele lørdag aften og spillede poker med Thomas, Emil og Anders.",
    findings: [
      {
        text: "Han skrev til Louise i juli: »Du så godt ud i aftes 😏«. Hun afviste ham.",
        requires: ["found:simon-louise"],
        sources: ["e-phone-simon"],
      },
      {
        text: "Han skrev undskyld til Rasmus fredag kl. 23.58. Lørdag morgen svarede Rasmus: »Ok. Vi er cool.«",
        requires: ["viewed:e-phone-simon"],
        sources: ["e-phone-simon"],
      },
      {
        text: "Hans telefon gik kun 347 skridt mellem 17.30 og 19.20. Han er med i Thomas' video kl. 18.24.",
        requiresAny: ["viewed:e-phone-simon", "viewed:e-terrace-analysis"],
        sources: ["e-phone-simon", "e-terrace-analysis"],
      },
      {
        text: "Emil siger, at vennerne aftalte deres forklaring søndag morgen »for Simons skyld« – på grund af slagsmålet og hans dom.",
        requires: ["asked:emil.msg"],
        sources: ["e-phone-emil"],
      },
      {
        text: "Han løj om, at Anders var hjemme. Anders sagde, at politiet ellers ville tro, det var Simon – på grund af slagsmålet.",
        requires: ["asked:simon.lie"],
      },
    ],
    contradictions: [
      {
        text: "Han siger, at alle fire var i huset hele aftenen. I Thomas' video kl. 18.24 mangler Anders – og Anders' bil.",
        requires: ["viewed:e-terrace-analysis", "asked:simon.night"],
        sources: ["e-terrace-analysis"],
      },
    ],
    linkedItems: ["e-group", "d-neighbour", "d-louise", "e-phone-simon", "e-terrace-analysis"],
  },
  {
    id: "louise",
    name: "Louise Holm",
    age: 30,
    portrait: "louise",
    role: "Kæreste",
    relation: "Rasmus' kæreste gennem seks år. Parret købte hus i Hjørring i februar.",
    personal: [
      ["Født", "27. september 1996, Brønderslev"],
      ["Stilling", "Sygeplejerske, Sygehuset i Hjørring"],
      ["Bopæl", "Hjørring (fælles hus med Rasmus)"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Louise var ikke med på turen. Hun talte med Rasmus i telefon fredag nat efter slagsmålet.",
      "Hun gav selv politiet adgang til Rasmus' iCloud.",
    ],
    motive: "Hun er begunstiget i en livsforsikring på 1,2 mio. kr.",
    statedAlibi: "På aftenvagt på sygehuset i Hjørring lørdag fra 15 til halv tolv.",
    findings: [
      {
        text: "Forsikringen blev oprettet ved huskøbet. Hun har en tilsvarende police med Rasmus som begunstiget.",
        requires: ["viewed:d-insurance"],
        sources: ["d-insurance"],
      },
      {
        text: "Hendes medarbejderkort blev brugt i Hjørring kl. 18.22 og 18.49.",
        requires: ["viewed:d-louise-shift"],
        sources: ["d-louise-shift"],
      },
      {
        text: "Hun vidste, at Rasmus ville gå til politiet med flugtbilistsagen. Hun skjulte det, fordi hun var bange for, at han selv ville blive straffet.",
        requires: ["asked:louise.knew"],
      },
    ],
    contradictions: [
      {
        text: "Hun siger, hun ikke ved, hvad Rasmus ville »rydde op i«. Men hun skrev fredag: »Har du sagt det til ham?« og »Det har ædt dig op i over et år«.",
        requires: ["found:louise-msg", "viewed:d-louise"],
        sources: ["e-cloud-rasmus", "d-louise"],
      },
    ],
    linkedItems: ["d-louise", "e-cloud-rasmus", "d-insurance", "d-louise-shift"],
  },
  {
    id: "thomas",
    name: "Thomas Vinther",
    age: 31,
    portrait: "thomas",
    role: "Bedste ven",
    relation: "Rasmus' bedste ven siden børnehaven. Lånte ham 40.000 kr. i foråret.",
    personal: [
      ["Født", "4. juni 1995, Hjørring"],
      ["Stilling", "Folkeskolelærer"],
      ["Bopæl", "Aalborg"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Thomas og Rasmus har været uadskillelige siden børnehaven. Thomas tog gruppefotoet lørdag og lagde det på Instagram.",
      "I foråret lånte han Rasmus 40.000 kr. til udbetalingen på huset. Rasmus har ikke betalt tilbage.",
    ],
    motive: "Rasmus skyldte ham 40.000 kr. og udskød tilbagebetalingen.",
    statedAlibi: "I sommerhuset hele lørdag aften. Spillede poker med de andre.",
    findings: [
      {
        text: "Rasmus lovede at betale tilbage i november. Thomas skrev: »Ingen stress med pengene.«",
        requiresAny: ["viewed:e-phone-thomas", "viewed:e-cloud-rasmus"],
        sources: ["e-phone-thomas"],
      },
      {
        text: "Han ringede til Rasmus kl. 20.45, 21.03 og 22.30 uden at komme igennem.",
        requires: ["viewed:e-phone-thomas"],
        sources: ["e-phone-thomas"],
      },
      {
        text: "Han filmede på terrassen kl. 18.24 – sammen med Simon og Emil, men uden Anders.",
        requires: ["viewed:e-terrace-analysis"],
        sources: ["e-terrace-analysis"],
      },
    ],
    contradictions: [
      {
        text: "Han siger, at Anders var i huset hele aftenen. Hans egen video viser, at Anders' bil var væk kl. 18.24.",
        requires: ["viewed:e-terrace-analysis", "asked:thomas.night"],
        sources: ["e-terrace-analysis"],
      },
    ],
    linkedItems: ["e-group", "e-phone-thomas", "e-terrace-analysis"],
  },
  {
    id: "kim",
    name: "Kim Mølgaard",
    age: 35,
    portrait: "kim",
    role: "Kok i Løkken – søn af en påkørt cyklist",
    relation: "Kendte ikke vennerne. Hans far blev påkørt af en flugtbilist i 2024. Han driver en Facebook-gruppe om sagen.",
    personal: [
      ["Født", "19. maj 1991, Løkken"],
      ["Stilling", "Kok, fiskerestaurant ved stranden i Løkken"],
      ["Bopæl", "Løkken"],
      ["Strafferegister", "Betinget dom for trusler, 2025 (mod en bilforhandler i forbindelse med farens sag)"],
    ],
    background: [
      "Kims far, Per Mølgaard, blev i august 2024 påkørt på sin cykel af en bilist, der kørte videre. Faderen har varige hjerneskader.",
      "Kim har drevet en Facebook-gruppe om sagen siden. I 2025 fik han en betinget dom for at true en bilforhandler, han mistænkte.",
      "Et gruppemedlem ringede søndag til politiet om hans opslag fra lørdag.",
    ],
    motive: "Hævn: Han mente, at én af dem, der var i bilen, var i Løkken i weekenden.",
    statedAlibi: "På arbejde i restaurantens køkken fra kl. 16 til 22.30.",
    findings: [
      {
        text: "Rasmus skrev til ham torsdag: »Jeg ved, hvem der kørte din far ned. Jeg sad i bilen.« Kim svarede lørdag: »Jeg finder dig.«",
        requires: ["found:kim-msg"],
        sources: ["e-cloud-rasmus"],
      },
      {
        text: "Køkkenets bonprinter viser, at han kvitterede for bestillinger kl. 18.12 og 18.44. Han holdt én rygepause ved halv syv – »et kvarter, måske mere«.",
        requires: ["viewed:d-kim-alibi"],
        sources: ["d-kim-alibi"],
      },
      {
        text: "Lørdag kl. 17.14 skrev han i sin gruppe: »Sommerhusene syd for byen. Jeg har set billedet. Jeg tager derud.«",
        requires: ["viewed:e-kim-post"],
        sources: ["e-kim-post"],
      },
      {
        text: "Hans telefon var på masten i Løkken by hele aftenen – aldrig på masten ved klitterne.",
        requires: ["viewed:e-telco-kim"],
        sources: ["e-telco-kim"],
      },
    ],
    contradictions: [
      {
        text: "Han siger, han aldrig har haft kontakt med Rasmus. Men de skrev sammen på Messenger fra torsdag til lørdag.",
        requires: ["found:kim-msg", "asked:kim.contact"],
        sources: ["e-cloud-rasmus"],
      },
    ],
    linkedItems: ["e-kim-post", "e-cloud-rasmus", "d-hitrun", "d-kim-alibi", "e-telco-kim"],
  },
  {
    id: "anders",
    name: "Anders Bech",
    age: 32,
    portrait: "anders",
    role: "Vært – barndomsven",
    relation: "Barndomsven. Sommerhuset tilhører hans forældre. Det var ham, der meldte Rasmus savnet.",
    personal: [
      ["Født", "30. november 1993, Hjørring"],
      ["Stilling", "Ejendomsmægler"],
      ["Bopæl", "Hjørring"],
      ["Bil", "Sølvgrå stationcar, AB 41 207"],
      ["Hund", "Bonnie, sort labrador"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Anders organiserer drengeturen hvert år i forældrenes sommerhus. Han har sin hund Bonnie med.",
      "Han ledte selv mod syd langs stranden lørdag aften og ville vente med at ringe til politiet til søndag morgen.",
    ],
    motive: "Ikke kendt ved sagens start.",
    statedAlibi: "I sommerhuset hele lørdag aften og spillede poker med de andre.",
    findings: [
      {
        text: "Han kørte fra huset med Bonnie kl. ca. 18 for at »hente øl i Løkken« og var tilbage ca. 19.15.",
        requiresAny: ["asked:anders.beer", "group_lie"],
      },
      {
        text: "Hans telefon var på masten ved klitterne og bunkerne fra 18.28 til 18.52 – ikke i Løkken by.",
        requires: ["viewed:e-telco-anders"],
        sources: ["e-telco-anders"],
      },
      {
        text: "Hans telefon gik 2.800 skridt og 9 etager op mellem 18.20 og 19.00.",
        requires: ["found:anders-steps"],
        sources: ["e-phone-anders"],
      },
      {
        text: "Samtalen med Rasmus blev slettet fra hans telefon lørdag kl. 19.22.",
        requires: ["viewed:e-phone-anders"],
        sources: ["e-phone-anders"],
      },
      {
        text: "Hans bil fik ny højre forlygte og kofanger på et værksted i Aalborg tre dage efter flugtbilistsagen. Betalt kontant.",
        requires: ["viewed:e-invoice"],
        sources: ["e-invoice"],
      },
    ],
    contradictions: [
      {
        text: "Han siger, han var i huset hele aftenen. Thomas' video viser, at hans bil og hund var væk kl. 18.24.",
        requires: ["viewed:e-terrace-analysis", "asked:anders.night"],
        sources: ["e-terrace-analysis"],
      },
      {
        text: "Han siger, der var kø i supermarkedet. Han betalte kl. 19.06, og hans telefon var ved klitterne indtil 18.52.",
        requires: ["viewed:e-receipt", "viewed:e-telco-anders"],
        sources: ["e-receipt", "e-telco-anders"],
      },
      {
        text: "Hans hund Bonnie løber ind i Rasmus' sidste video kl. 18.31 – og Rasmus siger »Anders?«.",
        requires: ["viewed:e-lastvideo-analysis"],
        sources: ["e-lastvideo-analysis"],
      },
    ],
    linkedItems: ["d-report", "e-group", "e-phone-anders", "e-telco-anders", "e-receipt", "e-lastvideo-analysis", "e-invoice"],
  },
  {
    id: "emil",
    name: "Emil Sørensen",
    age: 31,
    portrait: "emil",
    role: "Ven – chauffør på turen",
    relation: "Barndomsven. Kørte de andre op i sin røde bil og var den eneste, der ikke drak.",
    personal: [
      ["Født", "8. august 1995, Hjørring"],
      ["Stilling", "Laborant"],
      ["Bopæl", "Hjørring, med kæresten Ditte"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Emil er den stille i gruppen. Han drikker ikke og var chauffør på turen.",
      "Han ville ringe til politiet lørdag aften, men de andre ville vente.",
    ],
    motive: "Intet kendt.",
    statedAlibi: "I sommerhuset hele lørdag aften med de andre.",
    findings: [
      {
        text: "Kl. 22.14 skrev han til sin kæreste, at Anders ikke ville ringe til politiet. Søndag 07:41: »Vi har aftalt hvad vi siger til politiet.«",
        requires: ["found:emil-msg"],
        sources: ["e-phone-emil"],
      },
      {
        text: "Anders kom tilbage ca. 19.15 med en våd hund fuld af sand og spulede sine støvler af ved udehanen.",
        requires: ["asked:emil.return"],
      },
    ],
    contradictions: [
      {
        text: "Han siger, at alle var i huset hele aftenen. Han er med i Thomas' video kl. 18.24, hvor Anders mangler.",
        requires: ["viewed:e-terrace-analysis", "asked:emil.night"],
        sources: ["e-terrace-analysis"],
      },
    ],
    linkedItems: ["e-phone-emil", "e-terrace-analysis"],
  },
];
