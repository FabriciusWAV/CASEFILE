import type { Suspect } from "@/types/case";

export const suspects: Suspect[] = [
  {
    id: "camilla",
    name: "Camilla Vedel",
    age: 46,
    portrait: "camilla",
    role: "Ægtefælle",
    relation: "Gift med afdøde siden 2014. Fandt liget og ringede 1-1-2.",
    personal: [
      ["Født", "2. juni 1980, Aalborg"],
      ["Stilling", "Formand for Havnens Børnefond (ulønnet)"],
      ["Tidligere", "Galleriansvarlig, Galleri Nørrevold"],
      ["Bopæl", "Kystlunden 4, 2900 Hellerup"],
      ["Alarmbruger", "Bruger 2"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Mødte Henrik Vedel ved en udstillingsåbning i 2012. Parret blev gift to år senere med ægtepagt om fuldstændigt særeje.",
      "Har de seneste år drevet Havnens Børnefond og var vært for fondens efterårsgalla på Hotel Kongensgaard ved Kongens Nytorv fredag aften.",
      "Venner beskriver ægteskabet som 'korrekt, men køligt' gennem de seneste par år.",
    ],
    motive:
      "Begunstiget i en livsforsikring på 15 mio. kr. På grund af særeje ville hun ved en skilsmisse stå næsten uden formue.",
    statedAlibi:
      "Var vært for gallaen på Hotel Kongensgaard fra 18.40 til ca. 23.40 og overnattede derefter i hotellets suite 412. Kørte hjem i taxa lørdag morgen.",
    findings: [
      {
        text: "Hun er synlig på gallafotos kl. 21.48 og 23.21 og holdt tale fra scenen kl. 22.40–22.52 foran ca. 180 gæster.",
        requiresAny: ["viewed:e-gala-2148", "viewed:e-gala-2321", "viewed:d-gala"],
        sources: ["e-gala-2148", "e-gala-2321", "d-gala"],
      },
      {
        text: "Livsforsikring på 15.000.000 kr. med Camilla som eneste begunstigede.",
        requiresAny: ["viewed:e-insurance"],
        sources: ["e-insurance"],
      },
      {
        text: "Har indrømmet et forhold til kunsthandler Frederik Holm. Overnattede i hans lejlighed på Østerbro – ikke på hotellet.",
        requiresAny: ["camilla_affair"],
        sources: ["e-sms-frederik"],
      },
      {
        text: "Kendte ikke til faderskabstesten eller det planlagte nye testamente.",
        requiresAny: ["asked:camilla.paternity"],
      },
    ],
    contradictions: [
      {
        text: "Hun siger, hun sov i suite 412, men nøglekortloggen viser, at døren ikke blev åbnet efter kl. 18.02.",
        requiresAny: ["viewed:e-keycard"],
        sources: ["e-keycard"],
      },
    ],
    linkedItems: ["e-insurance", "e-gala-2148", "e-gala-2321", "e-keycard", "e-sms-frederik", "d-gala"],
  },
  {
    id: "mikkel",
    name: "Mikkel Vedel",
    age: 27,
    portrait: "mikkel",
    role: "Søn",
    relation: "Afdødes eneste barn fra første ægteskab.",
    personal: [
      ["Født", "21. august 1999, Gentofte"],
      ["Stilling", "Cykelmekaniker, Nørrebro"],
      ["Uddannelse", "Afbrudt jurastudium (KU)"],
      ["Bopæl", "Lærkehøjen 41, 3. th., 2200 København N"],
      ["Alarmbruger", "Slettet marts 2025"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Mistede sin mor som 12-årig. Forholdet til faderen har været anstrengt, siden han droppede ud af jurastudiet i 2021.",
      "Faderen fjernede hans alarmkode og nøgle i marts 2025, efter at Mikkel havde pantsat sin afdøde mors ring.",
      "Venner beskriver ham som impulsiv, men ikke voldelig.",
    ],
    motive:
      "Har spillegæld til en privat långiver. Skulle ifølge egne beskeder betale senest fredag og var blevet afvist af faderen.",
    statedAlibi:
      "Siger først, at han ikke har set sin far siden søndag, og at han var hjemme og derefter på Bodega Ravnen på Nørrebro fra ca. kl. 22.",
    findings: [
      {
        text: "Var i villaen fredag kl. ca. 21.05–21.35. Naboen hørte et skænderi og så ham køre i taxa.",
        requiresAny: ["mikkel_admits", "viewed:e-neighbour"],
        sources: ["e-neighbour", "e-sms-mikkel"],
      },
      {
        text: "Taxa hentede ham på Kystlunden 4 kl. 21.41 og satte ham af på Nørrebrogade kl. 22.03. Kortbetalinger på Bodega Ravnen 22:14, 23:31 og 01:48. Bartender og bodegaens kamera placerer ham der fra 22.05 til 01.52.",
        requiresAny: ["viewed:e-taxi"],
        sources: ["e-taxi"],
      },
      {
        text: "Skylder 410.000 kr. til en privat långiver med frist fredag.",
        requiresAny: ["mikkel_debt"],
        sources: ["e-creditor"],
      },
      {
        text: "Har indrømmet at have taget 20.000 kr. i kontanter fra kommoden i entréen.",
        requiresAny: ["mikkel_cash"],
        sources: ["e-bureau"],
      },
      {
        text: "Faderen sendte ham en sms kl. 21.52 – elleve minutter efter, at taxaen hentede Mikkel. Henrik Vedel var i live, efter at Mikkel var kørt.",
        requiresAny: ["viewed:e-sms-mikkel"],
        sources: ["e-sms-mikkel"],
      },
    ],
    contradictions: [
      {
        text: "Påstod ikke at have set faderen siden søndag – men sms'er, naboens forklaring og fingeraftryk placerer ham i villaen fredag aften.",
        requiresAny: ["asked:mikkel.lastseen"],
        sources: ["e-sms-mikkel", "e-neighbour", "d-forensic"],
      },
    ],
    linkedItems: ["e-sms-mikkel", "e-neighbour", "e-taxi", "e-creditor", "e-bureau", "e-glasses"],
  },
  {
    id: "jonas",
    name: "Jonas Brandt",
    age: 54,
    portrait: "jonas",
    role: "Økonomidirektør og medejer",
    relation: "Afdødes forretningspartner gennem 19 år. Ejer 12 % af Vedel Maritime A/S.",
    personal: [
      ["Født", "9. januar 1972, Odense"],
      ["Stilling", "CFO, Vedel Maritime A/S"],
      ["Ægtefælle", "Line Mørk Brandt"],
      ["Bopæl", "Skovbrynet Strand 18, 2930 Klampenborg"],
      ["Firmabil", "Ja (se firmabilsregister)"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Uddannet cand.merc.aud. og ansat i Vedel Maritime i 2007. Udnævnt til økonomidirektør i 2012 og medejer i 2016.",
      "Beskrives af medarbejdere som charmerende, effektiv og 'den eneste, Henrik lyttede til'.",
      "Repræsenterede Vedel Maritime ved gallaen fredag aften og sad ved bord 3.",
    ],
    motive: "Intet kendt motiv ved sagens start. Hans forhold til afdøde beskrives som tæt.",
    statedAlibi:
      "Var til gallaen på Hotel Kongensgaard hele aftenen fra ca. 19.20 til efter midnat. Ingen kontakt med Henrik Vedel fredag.",
    findings: [
      {
        text: "Kørte selv til gallaen i sin firmabil og benyttede hotellets valet-parkering.",
        requiresAny: ["jonas_drove"],
        sources: ["e-valet"],
      },
      {
        text: "Siger, at han var i lobbyen og førte telefonsamtaler med Singapore fra ca. 22.00 til 23.15.",
        requiresAny: ["jonas_calls"],
      },
      {
        text: "Hans svoger, Kasper Mørk, ejer Nordhavn Freight Consulting ApS, som har modtaget 11,42 mio. kr. fra Vedel Maritime.",
        requiresAny: ["viewed:d-cvr"],
        sources: ["d-cvr", "d-it"],
      },
      {
        text: "Modtog Sofie Lunds personlige alarmkode pr. mail den 2. oktober.",
        requiresAny: ["viewed:e-email-code"],
        sources: ["e-email-code"],
      },
    ],
    contradictions: [
      {
        text: "Siger, han ikke havde kontakt med Henrik fredag – men Henriks mail 'I aften' blev åbnet på hans telefon kl. 15.19 og slettet kl. 15.26.",
        requiresAny: ["viewed:e-email-tonight"],
        sources: ["e-email-tonight", "d-it"],
      },
      {
        text: "Hans bil blev bestilt i valet kl. 22.02 og afleveret igen kl. 23.18 – han forlod hotellet.",
        requiresAny: ["viewed:e-valet"],
        sources: ["e-valet"],
      },
      {
        text: "Siger, han førte telefonsamtaler i lobbyen – teledata viser ingen opkald mellem 22.03 og 23.19.",
        requiresAny: ["viewed:e-phone-jonas"],
        sources: ["e-phone-jonas"],
      },
      {
        text: "Siger, han hentede et dokument på kontoret – adgangskontrollen viser intet besøg efter 17.48.",
        requiresAny: ["viewed:e-office"],
        sources: ["e-office"],
      },
      {
        text: "ANPR registrerer hans firmabil på Strandvejen mod nord kl. 22.21 og mod syd kl. 23.07.",
        requiresAny: ["viewed:e-anpr"],
        sources: ["e-anpr"],
      },
    ],
    linkedItems: ["e-valet", "e-anpr", "e-phone-jonas", "e-email-tonight", "e-email-code", "e-office", "d-cvr", "d-fleet", "e-gala-2321"],
  },
  {
    id: "sofie",
    name: "Sofie Lund",
    age: 31,
    portrait: "sofie",
    role: "Direktionsassistent",
    relation: "Henrik Vedels personlige assistent siden februar 2022. Har egen nøgle og alarmkode til villaen.",
    personal: [
      ["Født", "30. april 1995, Aarhus"],
      ["Stilling", "Direktionsassistent, Vedel Maritime A/S"],
      ["Ansat", "Februar 2022"],
      ["Bopæl", "Valby Bakkehave 88, 1. tv., 2500 Valby"],
      ["Alarmbruger", "Bruger 4"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Opvokset i Aarhus hos sin mor, Birgit Lund. Faderen er ikke registreret.",
      "Arbejdede ofte fra Henrik Vedels hjemmekontor og havde derfor egen nøgle og egen alarmkode.",
      "Kolleger beskriver hende som diskret og loyal – 'hun vidste alt om Henriks kalender og intet om hans privatliv'.",
    ],
    motive: "Ved sagens start: Ingen kendt. Hendes personlige alarmkode blev brugt til at tilkoble alarmen kl. 23.01.",
    statedAlibi: "Hjemme i sin lejlighed i Valby hele aftenen. Talte i telefon med sin mor i Aarhus.",
    findings: [
      {
        text: "Hendes kode (bruger 4) tilkoblede alarmen kl. 23:01:37.",
        requiresAny: ["viewed:e-alarmlog"],
        sources: ["e-alarmlog"],
      },
      {
        text: "Teledata: Opkald til moderen fra 22.08 til 23.57 via mast ved Valby Langgade.",
        requiresAny: ["viewed:e-phone-sofie"],
        sources: ["e-phone-sofie"],
      },
      {
        text: "Henrik Vedel er hendes biologiske far (DNA-test september 2026). Han skulle mandag anerkende faderskabet og underskrive et nyt testamente.",
        requiresAny: ["sofie_daughter"],
        sources: ["e-paternity", "e-lawyer"],
      },
      {
        text: "Fandt på Henriks anmodning alle fakturaer fra Nordhavn Freight Consulting frem i ugerne før drabet.",
        requiresAny: ["sofie_nordhavn"],
      },
      {
        text: "Sendte sin alarmkode til Jonas Brandt pr. mail den 2. oktober i forbindelse med en bestyrelsesmiddag.",
        requiresAny: ["sofie_code"],
        sources: ["e-email-code"],
      },
    ],
    contradictions: [
      {
        text: "Hun beskrev forholdet til Henrik som 'rent professionelt' – faderskabstesten viser noget andet.",
        requires: ["asked:sofie.relationship", "viewed:e-paternity"],
        sources: ["e-paternity"],
      },
    ],
    linkedItems: ["e-alarmlog", "e-phone-sofie", "e-paternity", "e-lawyer", "e-email-code"],
  },
];
