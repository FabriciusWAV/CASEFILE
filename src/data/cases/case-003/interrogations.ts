import type { Interrogation } from "@/types/case";

/**
 * CASE 003 — interrogations. All answers are consistent with the fixed truth (solution.ts).
 * Four friends share one lie (Anders was home all evening). Only one of them lies to hide a crime.
 */
export const interrogations: Interrogation[] = [
  /* ================================================================ */
  /* SIMON LAURIDSEN                                                   */
  /* ================================================================ */
  {
    suspectId: "simon",
    room: "Afhøringslokale 2, Hjørring Politistation",
    intro: "Simon Lauridsen har stadig et gulgrønt blåt øje. Han sidder tilbagelænet med armene over kors og ser på uret, før du har sat dig.",
    questions: [
      {
        id: "simon.fight",
        text: "Hvad skete der fredag aften på terrassen?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Rasmus slog mig. Okay? Han havde fundet ud af, at jeg skrev til Louise i sommer. Det var nogle fulde beskeder. Ingenting." },
          { by: "suspect", text: "Thomas og Emil skilte os ad. Jeg skrev undskyld samme aften, og lørdag morgen var det fint. Vi var cool." },
          { by: "note", text: "Han rører ved øjet uden at tænke over det." },
        ],
      },
      {
        id: "simon.night",
        text: "Hvor var du lørdag aften, da Rasmus gik?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "I huset. Vi var der alle fire hele aftenen. Poker og øl. Rasmus gik ned for at se solnedgangen, og så kom han ikke tilbage." },
          { by: "note", text: "Han siger »alle fire« hurtigt, som om han har sagt det før." },
        ],
      },
      {
        id: "simon.phone",
        text: "Må vi se din telefon?",
        category: "Beviser",
        requires: ["asked:simon.night"],
        answer: [
          { by: "suspect", text: "Tag den bare. Der står intet om Rasmus, som I ikke allerede ved." },
          { by: "note", text: "Han låser den op og skubber den over bordet." },
        ],
        leadNote: "Simons telefon er tilføjet under Beviser (E-07).",
      },
      {
        id: "simon.louise",
        text: "Hvad var der mellem dig og Louise?",
        category: "Relation",
        requires: ["found:simon-louise"],
        answer: [
          { by: "suspect", text: "Intet. Jeg skrev én dum besked i juli, hun sagde nej, og så var det det. Det er det, I har set." },
          { by: "suspect", text: "Hvis I tror, jeg har gjort Rasmus noget på grund af Louise, så har I misforstået det hele." },
        ],
      },
      {
        id: "simon.lie",
        text: "Vi ved, at Anders ikke var i huset. Hvorfor løj du?",
        category: "Konfrontation",
        requires: ["group_lie"],
        answer: [
          { by: "note", text: "Han ser ned i bordet i lang tid." },
          { by: "suspect", text: "Søndag morgen, før vi ringede, sagde Anders, at vi skulle sige, at alle fire var hjemme hele aftenen. Han sagde, at ellers ville I tro, det var mig. På grund af slagsmålet." },
          { by: "suspect", text: "Jeg har en dom for vold. Jeg var bange. Det var for min skyld, troede jeg." },
          { by: "suspect", text: "Anders kørte efter øl ved sekstiden og kom tilbage over en time senere. Jeg tænkte ikke over det. Hvem tænker over en øltur?" },
        ],
        leadNote: "Simon bekræfter, at vennerne aftalte deres forklaring søndag morgen – efter Anders' forslag.",
      },
    ],
  },

  /* ================================================================ */
  /* LOUISE HOLM                                                       */
  /* ================================================================ */
  {
    suspectId: "louise",
    room: "Kontor, Hjørring Politistation",
    intro: "Louise Holm har ikke sovet, siden vennerne ringede søndag morgen. Hun har stadig sit medarbejderkort fra sygehuset i en snor om halsen. Hun har grædt, men hun svarer klart og præcist.",
    questions: [
      {
        id: "louise.rasmus",
        text: "Hvordan har Rasmus haft det den sidste tid?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Dårligt. Han sov ikke. Han var holdt op med at køre bil om natten. Han sagde, at han skulle »rydde op i noget« på turen." },
          { by: "suspect", text: "Jeg spurgte, men han ville ikke sige mere." },
          { by: "note", text: "Hun ser væk, da hun siger det sidste." },
        ],
      },
      {
        id: "louise.night",
        text: "Hvor var du lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "På arbejde. Aftenvagt på medicinsk afdeling fra tre til halv tolv. I kan få vagtplanen." },
          { by: "suspect", text: "Jeg skrev med ham kl. 17.55. Han ville filme solnedgangen til mig. Det gør han altid." },
        ],
        leadNote: "Sygehusets vagtplan og adgangslog er tilføjet under Dokumenter (D-10).",
      },
      {
        id: "louise.money",
        text: "Hvordan er jeres økonomi?",
        category: "Relation",
        requires: ["asked:louise.rasmus"],
        answer: [
          { by: "suspect", text: "Stram. Vi købte hus i februar. Rasmus lånte penge af Thomas til udbetalingen." },
          { by: "detective", text: "Er der en livsforsikring?" },
          { by: "suspect", text: "Ja. Banken anbefalede det. Vi har én på hinanden. Hvis I tror, jeg …" },
          { by: "note", text: "Hun stopper midt i sætningen og ryster på hovedet." },
        ],
        leadNote: "Forsikringsoplysningerne er tilføjet under Dokumenter (D-09).",
      },
      {
        id: "louise.knew",
        text: "Du skrev: »Har du sagt det til ham?« Hvad skulle Rasmus sige – og til hvem?",
        category: "Konfrontation",
        requires: ["found:louise-msg"],
        answer: [
          { by: "note", text: "Hun lukker øjnene." },
          { by: "suspect", text: "Jeg løj. Jeg vidste godt, hvad han mente. Undskyld." },
          { by: "suspect", text: "For to år siden sad Rasmus i en bil, der kørte en cyklist ned om natten. De kørte bare videre. Han har aldrig tilgivet sig selv." },
          { by: "suspect", text: "»A« er Anders. Det var Anders' bil, og det var Anders, der kørte. Rasmus ville give ham en chance for at melde sig selv, før han gik til politiet mandag." },
          { by: "suspect", text: "Jeg sagde ikke noget, fordi Rasmus jo også kørte videre. Jeg ville ikke have, at folk skulle huske ham sådan." },
        ],
        leadNote: "Louise forbinder flugtbilistsagen fra 2024 med Anders Bech.",
      },
    ],
  },

  /* ================================================================ */
  /* THOMAS VINTHER                                                    */
  /* ================================================================ */
  {
    suspectId: "thomas",
    room: "Afhøringslokale 1, Hjørring Politistation",
    intro: "Thomas Vinther har ikke sovet. Han spørger om nyt fra eftersøgningen, før du når at sige goddag, og han holder om sit krus med begge hænder.",
    questions: [
      {
        id: "thomas.rasmus",
        text: "Fortæl om Rasmus.",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Han er min bedste ven. Siden børnehaven. Han er den, der altid ringer, når man har det skidt." },
          { by: "suspect", text: "Men det sidste år har han været et andet sted. Stille. Han drak mindre og kunne sidde og stirre ud i luften midt i en samtale." },
        ],
      },
      {
        id: "thomas.night",
        text: "Hvad skete der lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Rasmus gik ned til vandet ved ti i seks. Vi andre var i huset hele aftenen. Poker. Vi var alle fire der." },
          { by: "suspect", text: "Da han ikke var tilbage kl. ni, gik vi ud og ledte. Vi troede, han var taget ind til Løkken." },
          { by: "note", text: "Han siger »alle fire« og kigger på sit krus." },
        ],
      },
      {
        id: "thomas.phone",
        text: "Har du billeder eller beskeder fra lørdag?",
        category: "Beviser",
        requires: ["asked:thomas.night"],
        answer: [
          { by: "suspect", text: "Der er gruppechatten og et par billeder. Tag telefonen. Jeg vil bare have ham fundet." },
          { by: "note", text: "Han låser telefonen op uden at tøve." },
        ],
        leadNote: "Thomas' telefon er tilføjet under Beviser (E-06).",
      },
      {
        id: "thomas.money",
        text: "Rasmus skyldte dig 40.000 kr. Var I uvenner?",
        category: "Relation",
        requiresAny: ["viewed:e-phone-thomas", "viewed:e-cloud-rasmus"],
        answer: [
          { by: "suspect", text: "Uvenner? Nej. Jeg lånte ham pengene til huset. Han skulle betale i november." },
          { by: "suspect", text: "Jeg spurgte én gang, hvornår. Det er det hele. Jeg havde givet ham dem, hvis han havde spurgt." },
        ],
      },
      {
        id: "thomas.video",
        text: "I din video kl. 18.24 er Anders og hans bil væk – og Emil skriver, at I har aftalt, hvad I siger. Hvor var Anders?",
        category: "Konfrontation",
        requires: ["found:terrace-video", "found:emil-msg"],
        answer: [
          { by: "note", text: "Thomas ser på videoen og derefter på Emils besked. Så lægger han hovedet i hænderne." },
          { by: "suspect", text: "Han kørte efter øl. Lige før seks, med Bonnie. Han kom tilbage kvart over syv." },
          { by: "suspect", text: "Søndag morgen sagde Anders, at vi skulle sige, at vi var hjemme alle fire. At ellers ville politiet hænge Simon op på slagsmålet. Det lød fornuftigt. Klokken var syv om morgenen, og vi var helt smadrede." },
          { by: "suspect", text: "Jeg tænkte ikke på, at det var Anders, vi dækkede over." },
        ],
        setsFlags: ["group_lie"],
        leadNote: "Thomas indrømmer, at vennerne aftalte en falsk forklaring – og at Anders var væk fra ca. 18 til 19.15.",
      },
      {
        id: "thomas.anders",
        text: "Hvordan var Anders, da han kom tilbage?",
        category: "Relation",
        requires: ["group_lie"],
        answer: [
          { by: "suspect", text: "Stille. Han satte øllet på bordet og gik ud bagved. Bonnie var våd." },
          { by: "suspect", text: "Da vi skulle ud og lede, ville han absolut gå sydpå alene. Vi andre tog stien mod nord." },
        ],
      },
    ],
  },

  /* ================================================================ */
  /* KIM MØLGAARD                                                      */
  /* ================================================================ */
  {
    suspectId: "kim",
    room: "Afhøringslokale 3, Hjørring Politistation",
    intro: "Kim Mølgaard kommer i kokkejakke direkte fra restauranten. Han sætter sig på kanten af stolen og lægger telefonen med skærmen nedad på bordet.",
    questions: [
      {
        id: "kim.father",
        text: "Fortæl om din far.",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Han blev kørt ned på sin cykel i august 2024. Om natten, på vej hjem fra en fødselsdag. Bilisten kørte videre." },
          { by: "suspect", text: "Han lå i grøften i over en halv time. Nu kan han ikke spise selv. Politiet lagde sagen i en skuffe." },
          { by: "note", text: "Hans kæbe strammer sig." },
        ],
        leadNote: "Den gamle flugtbilistsag er tilføjet under Dokumenter (D-06).",
      },
      {
        id: "kim.contact",
        text: "Kendte du Rasmus Krog?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Nej. Aldrig hørt om ham, før jeg så det i nyhederne." },
          { by: "detective", text: "Og dit opslag i gruppen lørdag?" },
          { by: "suspect", text: "Folk skriver til mig hele tiden med tips. Det betyder ingenting." },
        ],
      },
      {
        id: "kim.night",
        text: "Hvor var du lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "På arbejde. Jeg stod ved grillen fra fire til halv elleve. Spørg hvem som helst i køkkenet." },
        ],
        leadNote: "Restaurantens vagtplan og en kollegaforklaring er tilføjet under Dokumenter (D-11).",
      },
      {
        id: "kim.msg",
        text: "Rasmus skrev til dig torsdag. Du svarede: »Jeg finder dig.«",
        category: "Konfrontation",
        requires: ["found:kim-msg"],
        answer: [
          { by: "note", text: "Han ser på skærmbilledet og trækker vejret dybt." },
          { by: "suspect", text: "Ja. Jeg løj. Han skrev, at han sad i bilen. Han ville ikke sige, hvem der kørte." },
          { by: "suspect", text: "Jeg ville finde ham og få navnet. Jeg skrev i gruppen, at jeg ville tage derud. Det ville jeg også – efter lukketid. Men jeg stod i køkkenet hele aftenen." },
          { by: "suspect", text: "Tjek min telefon. Spørg souschefen. Jeg har intet at skjule – ikke den aften." },
        ],
        leadNote: "Kim har givet samtykke til udlevering af sine teledata (E-16).",
      },
    ],
  },

  /* ================================================================ */
  /* ANDERS BECH                                                       */
  /* ================================================================ */
  {
    suspectId: "anders",
    room: "Afhøringslokale 1, Hjørring Politistation",
    intro: "Anders Bech er pænt klædt og rejser sig og giver hånd, da du kommer ind. Han spørger, om der er nyt fra eftersøgningen, og om han må hjælpe med noget.",
    questions: [
      {
        id: "anders.house",
        text: "Fortæl om turen.",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Drengetur nummer fjorten. Mine forældres sommerhus. Vi har gjort det, siden vi var sytten." },
          { by: "suspect", text: "Fredag var lidt vild – Simon og Rasmus kom op at slås. Men lørdag var alt fint igen." },
        ],
      },
      {
        id: "anders.walk",
        text: "Hvorfor gik Rasmus alene ned til vandet?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Han ville se solnedgangen. Det gør han altid. Han spurgte i gruppen, om nogen ville med, men vi var midt i et spil." },
          { by: "note", text: "Han nævner ikke Rasmus' sms til ham kl. 17.52." },
        ],
      },
      {
        id: "anders.night",
        text: "Hvor var du lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "I huset. Vi var der alle fire hele aftenen og spillede poker, til vi gik ud og ledte ved ni-tiden." },
          { by: "suspect", text: "Jeg gik sydpå, fordi jeg kender stranden dernede bedst." },
        ],
      },
      {
        id: "anders.police",
        text: "Hvorfor ringede du først til politiet søndag morgen?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Vi troede, han var taget ind til Løkken. Han har gjort det før – gået sin vej, når han var sur." },
          { by: "suspect", text: "Set i bakspejlet burde vi have ringet med det samme. Det er jeg ked af." },
        ],
      },
      {
        id: "anders.beer",
        text: "Du var ikke i huset hele aftenen. Hvor var du?",
        category: "Konfrontation",
        requires: ["group_lie"],
        answer: [
          { by: "note", text: "Han smiler kort." },
          { by: "suspect", text: "Nå ja. Jeg kørte ind efter øl i Løkken. Det glemte jeg helt. Det var jo ingenting." },
          { by: "suspect", text: "Jeg tog Bonnie med. Der var kø i supermarkedet, så det tog lidt tid. Jeg var tilbage ved kvart over syv." },
          { by: "detective", text: "Hvorfor sagde I, at I var der alle fire?" },
          { by: "suspect", text: "For Simons skyld. Efter slagsmålet. Jeg ville ikke have, at I spildte tiden på ham." },
        ],
        setsFlags: ["anders_left"],
        leadNote: "Anders' teledata (E-12) og kvitteringen fra supermarkedet (E-13) er tilføjet under Beviser.",
      },
      {
        id: "anders.phone",
        text: "Må vi se din telefon?",
        category: "Beviser",
        requires: ["asked:anders.beer"],
        answer: [
          { by: "suspect", text: "Selvfølgelig. Jeg har intet at skjule." },
          { by: "note", text: "Han tøver et øjeblik med koden." },
        ],
        leadNote: "Anders' telefon er tilføjet under Beviser (E-09).",
      },
      {
        id: "anders.steps",
        text: "Din telefon gik 2.800 skridt og 9 etager mellem 18.20 og 19.00. Hvorfor?",
        category: "Konfrontation",
        requires: ["found:anders-steps"],
        answer: [
          { by: "suspect", text: "Jeg luftede Bonnie ved nedkørslen i Løkken, før jeg handlede. Hun skal have motion." },
          { by: "detective", text: "Ni etager? Der er fladt ved nedkørslen." },
          { by: "suspect", text: "Vi gik lidt op i klitterne. Jeg ved det ikke. Jeg talte ikke trapper." },
          { by: "note", text: "Han retter på sit urrem." },
        ],
      },
      {
        id: "anders.thread",
        text: "Hvorfor slettede du din samtale med Rasmus kl. 19.22?",
        category: "Konfrontation",
        requires: ["viewed:e-phone-anders"],
        answer: [
          { by: "suspect", text: "Det var privat. Noget mellem ham og mig. Det har intet med det her at gøre." },
          { by: "detective", text: "Han skrev til dig kl. 17.52, at han gik ned til bunkerne. Kun dig." },
          { by: "note", text: "Lang pause." },
          { by: "suspect", text: "Jeg gik ikke derned. Jeg kørte efter øl." },
        ],
      },
      {
        id: "anders.2024",
        text: "Hvad skete der natten til 16. august 2024?",
        category: "Konfrontation",
        requires: ["viewed:d-hitrun"],
        answer: [
          { by: "suspect", text: "Det ved jeg ikke. Hvorfor skulle jeg vide det?" },
          { by: "detective", text: "Din bil er en sølvgrå stationcar." },
          { by: "suspect", text: "Det er halvdelen af Nordjyllands biler. Jeg ramte et rådyr den sommer. Det kan I se på værkstedsregningen." },
        ],
        leadNote: "Værkstedets faktura er indhentet (E-14).",
      },
      {
        id: "anders.video",
        text: "Bonnie løber ind i Rasmus' sidste video ved bunkeren kl. 18.31. Han siger dit navn.",
        category: "Konfrontation",
        requires: ["viewed:e-lastvideo-analysis", "anders_left"],
        answer: [
          { by: "note", text: "Han bliver helt stille." },
          { by: "suspect", text: "Bonnie løb fra mig ved nedkørslen. Hun må have løbet derned. Jeg kaldte på hende." },
          { by: "detective", text: "Og Rasmus siger »Anders?«." },
          { by: "suspect", text: "Han troede vel, jeg var der, når hunden var der. Jeg vil gerne have en advokat nu." },
        ],
      },
      {
        id: "anders.found",
        text: "Vi har fundet Rasmus ved bunkeren. Under sandet.",
        category: "Konfrontation",
        requires: ["viewed:d-dogsearch"],
        answer: [
          { by: "note", text: "Anders er nu sigtet og har sin forsvarer med. Forsvareren lægger en hånd på hans arm. Anders ryster den af." },
          { by: "suspect", text: "Jeg ville bare snakke med ham. Han skulle ikke ødelægge alt. Mit job, mine forældre, det hele. For en ulykke for to år siden." },
          { by: "suspect", text: "Jeg sad i bilen ved nedkørslen i et kvarter. Jeg ringede til min mor og fik ikke sagt noget. Så gik jeg derned." },
          { by: "suspect", text: "Han stod oppe på bunkeren og sagde, at han havde skrevet til ham – sønnen. At det var for sent. Jeg tog fat i ham. Han faldt." },
          { by: "suspect", text: "Han trak ikke vejret. Jeg gik i panik. Jeg ville ikke …" },
          { by: "note", text: "Han siger ikke noget om sandet. Forsvareren afbryder afhøringen." },
        ],
        setsFlags: ["anders_confessed"],
        leadNote: "Anders Bech indrømmer, at han var ved bunkeren, og at Rasmus »faldt«.",
      },
    ],
  },

  /* ================================================================ */
  /* EMIL SØRENSEN                                                     */
  /* ================================================================ */
  {
    suspectId: "emil",
    room: "Afhøringslokale 2, Hjørring Politistation",
    intro: "Emil Sørensen sidder helt stille med hænderne i skødet. Han er den eneste af vennerne, der virker ædru, og den eneste, der ikke ser dig i øjnene.",
    questions: [
      {
        id: "emil.night",
        text: "Hvad lavede I lørdag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Vi … var i huset. Alle fire. Hele aftenen." },
          { by: "note", text: "Han siger det til bordpladen." },
        ],
      },
      {
        id: "emil.police",
        text: "Hvorfor gik der over 14 timer, før I ringede til politiet?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Jeg ville ringe lørdag aften. Anders sagde, at vi skulle vente. At Rasmus nok sov i byen." },
          { by: "suspect", text: "Det er hans forældres hus. Han bestemmer ligesom. Det er altid sådan." },
        ],
      },
      {
        id: "emil.phone",
        text: "Må vi se din telefon?",
        category: "Beviser",
        requires: ["asked:emil.police"],
        answer: [
          { by: "note", text: "Han tøver, ser på døren og låser så telefonen op." },
          { by: "suspect", text: "Der står nogle ting til Ditte. Min kæreste. Hun skal ikke have problemer." },
        ],
        leadNote: "Emils telefon er tilføjet under Beviser (E-08).",
      },
      {
        id: "emil.msg",
        text: "Du skrev til Ditte: »Vi har aftalt hvad vi siger til politiet.« Hvad har I aftalt?",
        category: "Konfrontation",
        requires: ["found:emil-msg"],
        answer: [
          { by: "note", text: "Han trækker vejret, som om han har holdt det inde siden søndag." },
          { by: "suspect", text: "Søndag morgen, før vi ringede, blev vi enige om at sige det samme. Alle sammen. Det var for Simons skyld – på grund af slagsmålet og hans dom." },
          { by: "detective", text: "Hvad er det, I siger, som ikke er sandt?" },
          { by: "suspect", text: "Det vil jeg ikke svare på, før jeg har talt med de andre. Jeg sladrer ikke om mine venner." },
          { by: "note", text: "Han ser hen mod døren. Thomas sidder i lokalet ved siden af." },
        ],
        leadNote: "Emil bekræfter, at vennerne aftalte en fælles forklaring søndag morgen – »for Simons skyld«. Han vil ikke sige, hvad der ikke er sandt.",
      },
      {
        id: "emil.return",
        text: "Fortæl præcist, hvornår Anders gik, og hvordan han kom tilbage.",
        category: "Alibi",
        requires: ["group_lie"],
        answer: [
          { by: "suspect", text: "Han skrev i gruppen kl. 17.58, at vi manglede øl. Ingen af os andre kunne køre, så han sagde, at han selv tog den, og kørte med Bonnie lige efter. Det var kun få minutter efter, at Rasmus var gået." },
          { by: "suspect", text: "Han kom tilbage omkring kvart over syv. Bonnie var drivvåd og fuld af sand. Han gik om bag huset og spulede sine støvler ved udehanen i lang tid." },
          { by: "suspect", text: "Jeg tænkte bare, at han havde været nede ved vandet med hunden. Men supermarkedet ligger ikke ved vandet." },
        ],
        leadNote: "Emil beskriver Anders' tilbagekomst kl. ca. 19.15.",
      },
    ],
  },
];
