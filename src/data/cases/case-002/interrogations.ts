import type { Interrogation } from "@/types/case";

/**
 * CASE 002 — interrogations. All answers are consistent with the fixed truth (solution.ts).
 * In this case the most obvious suspect tells the truth from the start; the others lie,
 * and only one of them lies to hide the crime.
 */
export const interrogations: Interrogation[] = [
  /* ================================================================ */
  /* MARIA KRAGH                                                       */
  /* ================================================================ */
  {
    suspectId: "maria",
    room: "Afhøringslokale 1, Randers Politistation",
    intro: "Maria Kragh er mødt sammen med sin søster, som venter udenfor. Hun har en papirserviet krøllet sammen i hånden og ser på dig, før du har sagt noget.",
    questions: [
      {
        id: "maria.lastcontact",
        text: "Hvornår talte du sidst med Jesper?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Han ringede kl. lidt i et om natten. Han var fuld. Han spurgte, om jeg kunne hente ham ved restauranten." },
          { by: "suspect", text: "Jeg sagde nej. Børnene sov, og jeg orkede ikke at slæbe en fuld mand hjem. Jeg sagde, han skulle gå hjem og sove." },
          { by: "note", text: "Hun presser læberne sammen. »Det var det sidste, jeg sagde til ham.«" },
        ],
      },
      {
        id: "maria.night",
        text: "Hvad lavede du resten af natten?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Jeg gik i seng. Jeg sov, til jeres folk ringede på døren lørdag." },
          { by: "note", text: "Hun ser ned i bordet." },
        ],
      },
      {
        id: "maria.sms",
        text: "Hørte du mere fra ham efter opkaldet?",
        category: "Beviser",
        requires: ["asked:maria.lastcontact"],
        answer: [
          { by: "suspect", text: "Ja. En sms kl. 01.47: at han sov hos Nikolaj, og at jeg ikke skulle ringe." },
          { by: "suspect", text: "Jeg var lettet. Jeg tænkte: Godt, så er han i det mindste ikke alene. Jeg har skærmbillederne, hvis I vil se dem." },
        ],
        leadNote: "Maria har udleveret skærmbilleder af sms-tråden.",
      },
      {
        id: "maria.marriage",
        text: "Hvordan stod det til mellem jer?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Han flyttede i september. Vi kunne ikke tale sammen uden at skændes. Det var firmaet, altid firmaet." },
          { by: "suspect", text: "Men de sidste par uger var han begyndt at komme forbi. Han spiste med børnene. Jeg troede … jeg ved ikke, hvad jeg troede." },
        ],
      },
      {
        id: "maria.call",
        text: "Hvad sagde han i opkaldet kl. 00.58?",
        category: "Relation",
        requires: ["asked:maria.lastcontact"],
        answer: [
          { by: "suspect", text: "Han sagde: »Jeg vil hjem. Jeg har lavet noget lort, som jeg skal fortælle dig om.«" },
          { by: "suspect", text: "Jeg troede, det var sprutten, der talte. Han var sentimental, når han havde drukket." },
        ],
      },
      {
        id: "maria.money",
        text: "Ved du, hvad der sker med firmaet og hans pension nu?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Det har advokaten sagt noget om. At papirerne ikke var underskrevet, og at jeg derfor stadig er hans kone." },
          { by: "suspect", text: "Hvis du spørger, om jeg ville slå ham ihjel for et vognmandsfirma, så er svaret nej. Jeg har aldrig villet have noget med det firma at gøre." },
        ],
      },
      {
        id: "maria.otherwoman",
        text: "Tror du, Jesper havde en anden?",
        category: "Relation",
        requiresAny: ["asked:maria.call", "viewed:e-scan"],
        answer: [
          { by: "suspect", text: "I oktober fandt jeg en hårklemme i hans bil. Ikke min. Han sagde, den var Idas. Ida har kort hår." },
          { by: "suspect", text: "Jeg spurgte ikke igen. Jeg ville ikke vide det." },
          { by: "note", text: "Hun ved ikke, hvem det kunne være." },
        ],
      },
      {
        id: "maria.style",
        text: "Lyder sms'en kl. 01.47 som noget, Jesper ville skrive?",
        category: "Beviser",
        requires: ["viewed:e-sms-maria"],
        answer: [
          { by: "note", text: "Hun ser længe på skærmbilledet." },
          { by: "suspect", text: "Nej. Han skrev aldrig med store bogstaver. Aldrig punktum. Han skrev »ok« og »ring«, og så var det det." },
          { by: "suspect", text: "Og Nikolaj? De har knap nok talt sammen uden for kontoret siden sommer. Han har aldrig sovet derude. Det tænkte jeg slet ikke over i nat." },
        ],
      },
      {
        id: "maria.calls",
        text: "Du ringede til ham kl. 01.19 og 01.23. Du sagde, du sov.",
        category: "Konfrontation",
        requires: ["viewed:e-telco-jesper"],
        answer: [
          { by: "note", text: "Hun lukker øjnene et øjeblik." },
          { by: "suspect", text: "Jeg fortrød. Ti minutter efter, at jeg havde lagt på. Jeg tog bilen og kørte ind for at hente ham. Børnene sov. Jeg lod dem være alene." },
          { by: "suspect", text: "Det er derfor, jeg ikke sagde det. Jeg skammer mig. Jeg holdt ved restauranten og ringede, og han afviste mig. Så ringede jeg igen, og han tog den ikke." },
        ],
        setsFlags: ["maria_drove"],
        leadNote: "Maria har givet adgang til kørselsloggen i sin bils app.",
      },
      {
        id: "maria.drive",
        text: "Hvad gjorde du, da han ikke tog telefonen?",
        category: "Alibi",
        requires: ["maria_drove"],
        answer: [
          { by: "suspect", text: "Jeg kørte forbi hans lejlighed. Der var mørkt. Bilen holdt i gården, så jeg troede, han var gået op og var faldet i søvn." },
          { by: "suspect", text: "Så kørte jeg hjem langs havnen. Jeg var hjemme før kvart i to. Og så kom sms'en, og jeg tænkte, at han nok var taget ud til Nikolaj i stedet." },
        ],
      },
    ],
  },

  /* ================================================================ */
  /* NIKOLAJ KRAGH                                                     */
  /* ================================================================ */
  {
    suspectId: "nikolaj",
    room: "Afhøringslokale 3, Randers Politistation",
    intro: "Nikolaj Kragh sidder med armene over kors og firmajakken på. Han lugter af cigaretter og har tydeligvis ikke sovet.",
    questions: [
      {
        id: "nikolaj.lastseen",
        text: "Hvornår så du din bror sidst?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Ved baren på Pakhus. Vi skændtes ved halv elleve-tiden, og bagefter holdt vi os fra hinanden." },
          { by: "suspect", text: "Da jeg gik, sad han og glanede ned i sin telefon." },
        ],
      },
      {
        id: "nikolaj.night",
        text: "Hvordan kom du hjem?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Taxa. Ved halv et-tiden. Hjem til Vorup og i seng." },
          { by: "note", text: "Han svarer hurtigt og kigger på døren." },
        ],
        leadNote: "Taxaselskabets register og P-husets nummerpladelog er rekvireret.",
      },
      {
        id: "nikolaj.argument",
        text: "Hvad skændtes I om ved baren?",
        category: "Relation",
        requires: ["asked:nikolaj.lastseen"],
        answer: [
          { by: "suspect", text: "Salget. Han ville sælge hele lortet til NordLink. Det firma, far byggede op fra én lastbil." },
          { by: "suspect", text: "Ja, jeg sagde »over mit lig«. Det siger man. Det betyder ikke, at man slår sin bror ihjel." },
        ],
        leadNote: "Hensigtserklæringen om salget er fundet i afdødes lejlighed.",
      },
      {
        id: "nikolaj.firm",
        text: "Hvad sker der med salget nu?",
        category: "Relation",
        requires: ["asked:nikolaj.argument"],
        answer: [
          { by: "suspect", text: "Det falder bort. Det ved jeg godt, hvordan det ser ud." },
          { by: "suspect", text: "Men nu ejer Maria og ungerne hans del. Tror du, jeg vil drive firma med min svigerinde og en advokat? Det her gør ikke noget lettere for mig." },
        ],
      },
      {
        id: "nikolaj.who",
        text: "Hvem talte Jesper med efter midnat?",
        category: "Relation",
        requires: ["asked:nikolaj.lastseen"],
        answer: [
          { by: "suspect", text: "Ingen. Han sad og skrev på telefonen hele tiden. Smilede ikke." },
          { by: "suspect", text: "Sara gik tidligt. En af pigerne sagde, hun havde grædt ude på toilettet. Jeg tænkte ikke mere over det." },
        ],
      },
      {
        id: "nikolaj.kenneth",
        text: "Hvad med Kenneth Bach?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Kenneth er en stor kæft. Men han er ikke ond." },
          { by: "suspect", text: "Hvis du spørger mig, var det forkert at fyre ham. Jesper havde travlt. Han tjekkede ikke tankningerne ordentligt." },
        ],
      },
      {
        id: "nikolaj.sms",
        text: "Jespers telefon skrev kl. 01.47 til Maria, at han sov hos dig.",
        category: "Beviser",
        requires: ["viewed:e-sms-maria"],
        answer: [
          { by: "suspect", text: "Hos mig? Han har ikke været hjemme hos mig i et halvt år." },
          { by: "suspect", text: "Han kom ikke. Ingen ringede på. Det har han ikke skrevet – eller også løj han for hende." },
        ],
      },
      {
        id: "nikolaj.taxi",
        text: "Taxaselskabet har ingen tur i dit navn. Og din bil kørte ud af P-huset kl. 00.41.",
        category: "Konfrontation",
        requiresAny: ["viewed:d-taxi", "viewed:e-phus-log"],
        answer: [
          { by: "note", text: "Han læner sig tilbage og puster ud." },
          { by: "suspect", text: "Okay. Jeg kørte selv. Jeg havde fået fire-fem øl. Hvis det kommer ud, ryger kørekortet – også til lastbilerne – og så er jeg færdig i branchen." },
          { by: "suspect", text: "Men jeg kørte direkte hjem. Fem minutter. Jeg satte mig foran fjernsynet med en kamp. Tjek mit tv, tjek min telefon. Jeg var hjemme." },
        ],
        setsFlags: ["nikolaj_drunk"],
        leadNote: "Nikolaj er vejledt om, at han ikke har pligt til at udtale sig om spirituskørslen. Han har givet samtykke til at udlevere sine tele- og streamingdata.",
      },
      {
        id: "nikolaj.home",
        text: "Var der nogen sammen med dig derhjemme?",
        category: "Alibi",
        requires: ["nikolaj_drunk"],
        answer: [
          { by: "suspect", text: "Nej. Jeg bor alene. Men jeg sad og spolede i kampen til langt over to. Det kan man vel se et sted." },
        ],
      },
    ],
  },

  /* ================================================================ */
  /* KENNETH BACH                                                      */
  /* ================================================================ */
  {
    suspectId: "kenneth",
    room: "Afhøringslokale 2, Randers Politistation",
    intro: "Kenneth Bach er en stor mand i en for lille jakke. Han er mødt uden advokat og siger, før du er nået at sætte dig: »Jeg ved godt, hvordan det ser ud.«",
    questions: [
      {
        id: "kenneth.background",
        text: "Hvorfor blev du fyret?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Han sagde, jeg havde stjålet diesel på kortet. Over 1.800 liter. Jeg har aldrig stjålet så meget som en kuglepen." },
          { by: "suspect", text: "Halvdelen af de tankninger er lavet, mens jeg holdt i Hamborg. Fagforeningen har papirerne. Han ville ikke se dem." },
        ],
        leadNote: "Bortvisningsbrevet og fagforeningens indsigelse er indhentet.",
      },
      {
        id: "kenneth.door",
        text: "Du truede ham ved restaurantens dør kl. 23.31.",
        category: "Konfrontation",
        requiresAny: ["viewed:e-doorcam", "viewed:d-witness"],
        answer: [
          { by: "suspect", text: "Ja. Jeg sagde, han skulle få det betalt. Jeg mente min løn. Jeg har to børn og ingen løn for december." },
          { by: "suspect", text: "Det var dumt. Jeg havde fået et par stykker. Men jeg rørte ham ikke, og det kan I se på jeres kamera." },
        ],
      },
      {
        id: "kenneth.night",
        text: "Hvor tog du hen bagefter?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Bodega Sluppen. Jeg var der fra kvart i tolv til de lukkede ved ti over to. Bartenderen kender mig." },
          { by: "suspect", text: "Jeg var ude at ryge et godt stykke tid omkring et. Jeg ringede til min søster og tudede. Det kan hun bekræfte." },
        ],
        leadNote: "Bartenderen er afhørt. Kortbetalinger og teledata er rekvireret.",
      },
      {
        id: "kenneth.record",
        text: "Du er tidligere dømt for vold.",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "2009. Jeg var 28 og fuld og slog en fyr på en bar i Grenaa. Jeg fik en betinget dom og fortjente den." },
          { by: "suspect", text: "Jeg har ikke rørt nogen siden. Spørg hvem som helst." },
        ],
      },
      {
        id: "kenneth.outside",
        text: "Bartenderen siger, du var væk omkring 20 minutter omkring kl. 1.",
        category: "Alibi",
        requires: ["viewed:e-bartender"],
        answer: [
          { by: "suspect", text: "Jeg stod under markisen lige uden for døren og talte med Lone, min søster. Fra lidt før et til et kvarter over." },
          { by: "suspect", text: "Så gik jeg ind og købte en øl. Jeg har ikke været nede ved havnen. Jeg har ikke bil, og jeg gik ikke nogen steder." },
        ],
      },
      {
        id: "kenneth.sara",
        text: "Hvem i firmaet stod Jesper tættest på?",
        category: "Relation",
        requires: ["asked:kenneth.background"],
        answer: [
          { by: "suspect", text: "Sara på kontoret. Hun kørte med ham ud til kunder, også om aftenen. Folk snakkede, men ingen sagde noget højt." },
          { by: "suspect", text: "Hun er sød nok. Men hun var den, der fandt »mine« tankninger. Hun ville gerne gøre et godt indtryk på ham." },
        ],
      },
      {
        id: "kenneth.river",
        text: "Kender du Kanobroen ved Vasen?",
        category: "Beviser",
        requires: ["viewed:d-jetty"],
        answer: [
          { by: "suspect", text: "Ved kolonihaverne? Jeg har været der med ungerne og fodret ænder for mange år siden." },
          { by: "suspect", text: "Men det er langt ude. Til fods tager det over en halv time fra byen. Og jeg var på Sluppen, det har I jo set." },
        ],
      },
    ],
  },

  /* ================================================================ */
  /* SARA HOLM                                                         */
  /* ================================================================ */
  {
    suspectId: "sara",
    room: "Afhøringslokale 1, Randers Politistation",
    intro: "Sara Holm er velklædt og meget rolig. Hun sidder med hænderne foldet i skødet under bordet og svarer høfligt og præcist.",
    questions: [
      {
        id: "sara.role",
        text: "Hvordan var det at arbejde for Jesper?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Han var en god chef. Krævende, men retfærdig. Jeg planlægger chaufførernes ture, så vi talte sammen hver dag." },
          { by: "suspect", text: "Det er forfærdeligt. Jeg kan ikke forstå, at han bare faldt i vandet." },
        ],
      },
      {
        id: "sara.lastseen",
        text: "Hvornår så du ham sidst?",
        category: "Baggrund",
        answer: [{ by: "suspect", text: "I baren omkring midnat. Han sad med sin telefon. Jeg sagde ikke farvel, jeg gik bare." }],
      },
      {
        id: "sara.night",
        text: "Hvad gjorde du, da du gik fra julefrokosten?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Jeg var chauffør for et par kolleger, men de ville blive. Så jeg gik ved kvart over tolv, hentede bilen i P-huset og kørte hjem til Kristrup." },
          { by: "suspect", text: "Jeg lå i seng inden kvart i et. Jeg skulle tidligt op. Vi har vagt om lørdagen." },
        ],
        leadNote: "P-husets nummerpladelog er rekvireret.",
      },
      {
        id: "sara.texts",
        text: "Jesper skrev til dig kl. 23.58, og du skrev tilbage kl. 00.01 og 00.49. Hvad handlede det om?",
        category: "Beviser",
        requires: ["viewed:e-telco-jesper"],
        answer: [
          { by: "suspect", text: "Vagtplanen til lørdag. To chauffører havde meldt sig syge. Jeg svarede, at det var løst." },
          { by: "note", text: "Svaret kommer prompte, som om det er øvet." },
        ],
        leadNote: "Retskendelse til afdødes iCloud-sikkerhedskopi er bedt om.",
      },
      {
        id: "sara.phus",
        text: "Din bil kørte ud af P-huset kl. 00.16, ind igen kl. 00.21 og først ud kl. 01.01.",
        category: "Konfrontation",
        requires: ["viewed:e-phus-log"],
        answer: [
          { by: "note", text: "Hun tøver for første gang." },
          { by: "suspect", text: "Jeg … havde glemt min taske. Og så sad jeg i bilen et stykke tid. Jeg var ked af noget privat." },
          { by: "suspect", text: "Det har ikke noget med Jesper at gøre." },
        ],
        setsFlags: ["sara_lied"],
      },
      {
        id: "sara.pickup",
        text: "Facadekameraet viser en lille bil, der samler en mand i mørk frakke op kl. 01.02.",
        category: "Konfrontation",
        requires: ["asked:sara.phus", "viewed:e-cctv-pickup"],
        answer: [
          { by: "suspect", text: "Okay. Ja. Det var mig. Han ville tale, og vi kørte en tur." },
          { by: "suspect", text: "Jeg satte ham af ved broen ved Tørvebryggen ved halv to-tiden. Han ville gå hjem langs havnen. Han var fuld. Jeg skulle aldrig have ladet ham gå alene." },
          { by: "note", text: "Hun ser direkte på dig, mens hun siger det." },
          { by: "note", text: "Sara Holm er herefter sigtet og vejledt om sin ret til ikke at udtale sig og til at få en forsvarer. Hun ønsker at fortsætte uden." },
        ],
        setsFlags: ["sara_pickup"],
        leadNote: "Der er udstedt ransagningskendelse til Sara Holms bil.",
      },
      {
        id: "sara.relationship",
        text: "I havde et forhold.",
        category: "Relation",
        requiresAny: ["viewed:e-icloud", "viewed:e-scan"],
        requires: ["asked:sara.texts"],
        answer: [
          { by: "note", text: "Hun er stille længe." },
          { by: "suspect", text: "Siden april. Han sagde, at han ville gå fra Maria. Han sagde det i april, og han sagde det igen i oktober." },
          { by: "suspect", text: "Jeg er gravid. Snart tretten uger. Scanningen … den gav jeg ham. Han græd, da han så den." },
        ],
      },
      {
        id: "sara.breakup",
        text: "Kl. 23.58 skrev han, at det var slut.",
        category: "Relation",
        requires: ["viewed:e-icloud"],
        answer: [
          { by: "suspect", text: "Over en sms. Midt i julefrokosten, med alle kollegerne rundt om mig. »Jeg betaler alt, hvad du skal bruge.« Som om jeg var en regning." },
          { by: "suspect", text: "Selvfølgelig ville jeg tale med ham. Det havde jeg ret til." },
        ],
      },
      {
        id: "sara.masts",
        text: "Din telefon var på masten ved Vasen fra 01.09 til 01.31 – ikke ved Tørvebryggen.",
        category: "Konfrontation",
        requires: ["viewed:e-telco-sara", "sara_pickup"],
        answer: [
          { by: "suspect", text: "Vi kørte ud til kolonihaverne. Der kom vi nogle gange. Vi gik ned til åen og talte." },
          { by: "suspect", text: "Han gik derfra. Han ville gå hjem. Jeg kørte." },
          { by: "note", text: "Hun holder højre hånd skjult under bordet. Da hun rækker ud efter vandglasset, ser du, at neglen på hendes ringfinger mangler." },
        ],
      },
      {
        id: "sara.nail",
        text: "Teknikerne fandt en rød akrylnegl mellem plankerne på Kanobroen.",
        category: "Konfrontation",
        requires: ["viewed:d-jetty", "asked:sara.masts"],
        answer: [
          { by: "note", text: "Hun begynder at græde – stille, uden at flytte blikket fra bordet." },
          { by: "suspect", text: "Han ville gå. Jeg tog fat i ham. Han rev sig løs, og jeg skubbede … jeg skubbede ham væk fra mig. Han faldt baglæns og slog hovedet, og så var han væk." },
          { by: "suspect", text: "Det var helt sort. Jeg kunne ikke se ham i vandet. Jeg kunne ikke se noget." },
          { by: "note", text: "Hun nævner ikke at have ringet efter hjælp." },
        ],
      },
      {
        id: "sara.phone",
        text: "Jespers telefon sendte en sms fra masten i Kristrup kl. 01.47. Hvordan kom hans telefon hjem til dig?",
        category: "Konfrontation",
        requires: ["viewed:e-telco-sara", "viewed:e-telco-jesper", "asked:sara.masts"],
        answer: [
          { by: "note", text: "Lang tavshed." },
          { by: "suspect", text: "Den lå på broen. Den var faldet ud af hånden på ham." },
          { by: "suspect", text: "Jeg vil gerne tale med en advokat nu." },
          { by: "note", text: "Afhøringen afbrydes kl. 15.42." },
        ],
      },
    ],
  },
];
