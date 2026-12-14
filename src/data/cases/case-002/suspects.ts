import type { Suspect } from "@/types/case";

export const suspects: Suspect[] = [
  {
    id: "maria",
    name: "Maria Kragh",
    age: 39,
    portrait: "maria",
    role: "Ægtefælle (separeret)",
    relation: "Gift med afdøde siden 2012. Separeret siden september. Mor til parrets to børn.",
    personal: [
      ["Født", "3. april 1987, Viborg"],
      ["Stilling", "Lærer i dansk og musik"],
      ["Bopæl", "Egehøjen 22, 8930 Randers NØ (Dronningborg)"],
      ["Bil", "Hvid Škoda Enyaq, BN 34 882"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Jesper flyttede hjemmefra i september efter mange skænderier. Maria blev boende i huset i Dronningborg med Ida og Oscar.",
      "Skilsmissepapirerne var udfyldt, men ikke underskrevet. Venner fortæller, at parret i de sidste uger var begyndt at tale sammen igen.",
      "Beskrives som rolig og ordentlig. Hun fik dødsbudskabet lørdag kl. 10:20, mens hun gjorde Ida klar til sin opvisning – Jesper havde lovet at komme.",
    ],
    motive:
      "Da skilsmissen ikke var underskrevet, arver hun som ægtefælle en stor del af boet – herunder Jespers 70 % af firmaet – og hun er begunstiget i hans pensionsordning på 3,1 mio. kr.",
    statedAlibi:
      "Hjemme i Dronningborg med børnene hele natten. Jesper ringede kl. ca. 01 og bad hende hente ham. Hun sagde nej og gik i seng.",
    findings: [
      {
        text: "Hun modtog kl. 01:47 en sms fra Jespers telefon: »Sover hos Nikolaj i nat. Ring ikke, jeg har det fint.«",
        requiresAny: ["asked:maria.sms", "viewed:e-sms-maria"],
        sources: ["e-sms-maria"],
      },
      {
        text: "I opkaldet kl. 00:58 sagde Jesper: »Jeg vil hjem. Jeg har lavet noget lort, som jeg skal fortælle dig om.«",
        requiresAny: ["asked:maria.call"],
      },
      {
        text: "Hun kørte til byen for at hente Jesper. Bilens log viser, at hun holdt ved Pakhus 9 og ved hans lejlighed og var hjemme igen kl. 01:41. Bilen var ikke vest for broen.",
        requiresAny: ["viewed:e-car-maria"],
        sources: ["e-car-maria"],
      },
      {
        text: "Hun mener ikke, at sms'en kl. 01:47 er skrevet af Jesper: Han skrev aldrig med store bogstaver eller punktum.",
        requiresAny: ["asked:maria.style"],
        sources: ["e-sms-maria"],
      },
    ],
    contradictions: [
      {
        text: "Hun siger, hun gik i seng efter opkaldet kl. 00:58. Men hun ringede til Jesper kl. 01:19 og kl. 01:23.",
        requiresAny: ["viewed:e-telco-jesper"],
        sources: ["e-telco-jesper"],
      },
    ],
    linkedItems: ["e-telco-jesper", "e-sms-maria", "e-car-maria", "d-vehicles"],
  },
  {
    id: "nikolaj",
    name: "Nikolaj Kragh",
    age: 33,
    portrait: "nikolaj",
    role: "Bror og medejer",
    relation: "Afdødes lillebror. Ejer 30 % af Kragh Transport ApS og er trafikleder i firmaet.",
    personal: [
      ["Født", "17. juli 1993, Randers"],
      ["Stilling", "Trafikleder, Kragh Transport ApS"],
      ["Bopæl", "Kildebakken 9, 8940 Randers SV (Vorup)"],
      ["Bil", "Sort Ford Ranger, DP 27 553"],
      ["Kørekort", "B, C, CE"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Har arbejdet i firmaet, siden han var 17. Arvede sine 30 % efter faderen, Erik Kragh, i 2016.",
      "Har ifølge kolleger altid levet i storebrorens skygge. Brødrene har ikke talt sammen privat siden sommer.",
      "Kæmpede imod Jespers planer om at sælge firmaet til NordLink Logistik A/S.",
    ],
    motive:
      "Jesper ville sælge familiefirmaet og kunne efter ejeraftalen tvinge Nikolaj til at sælge med. Med Jespers død bortfalder salget.",
    statedAlibi: "Tog en taxa hjem til Vorup ved halv et-tiden og gik i seng.",
    findings: [
      {
        text: "Skændtes med Jesper ved baren kl. 22:40 om salget: »Det sker over mit lig.«",
        requiresAny: ["viewed:d-witness"],
        sources: ["d-witness"],
      },
      {
        text: "Hensigtserklæringen om salget bortfalder ved en af ejernes død.",
        requiresAny: ["viewed:e-offer"],
        sources: ["e-offer"],
      },
      {
        text: "Har indrømmet, at han kørte hjem i sin egen bil efter at have drukket. Han har CE-kørekort og ville miste sit job ved en spirituskørsel.",
        requiresAny: ["nikolaj_drunk"],
      },
      {
        text: "Hans telefon var på masten i Vorup fra kl. 00:47, og hans tv blev betjent fra 00:51 til 02:41.",
        requiresAny: ["viewed:e-telco-nikolaj", "viewed:e-stream-nikolaj"],
        sources: ["e-telco-nikolaj", "e-stream-nikolaj"],
      },
      {
        text: "Jesper har ikke været hjemme hos ham i et halvt år. Sms'en om, at Jesper »sov hos Nikolaj«, er usand.",
        requiresAny: ["asked:nikolaj.sms"],
        sources: ["e-sms-maria"],
      },
    ],
    contradictions: [
      {
        text: "Han siger, han tog en taxa. Taxaselskabet har ingen tur, og hans bil kørte ud af P-huset kl. 00:41.",
        requiresAny: ["viewed:d-taxi", "viewed:e-phus-log"],
        sources: ["d-taxi", "e-phus-log"],
      },
    ],
    linkedItems: ["d-witness", "e-offer", "d-taxi", "e-phus-log", "e-telco-nikolaj", "e-stream-nikolaj"],
  },
  {
    id: "kenneth",
    name: "Kenneth Bach",
    age: 45,
    portrait: "kenneth",
    role: "Fyret chauffør",
    relation: "Lastbilchauffør hos Kragh Transport i 11 år. Bortvist af afdøde den 27. november.",
    personal: [
      ["Født", "2. februar 1981, Grenaa"],
      ["Stilling", "Lastbilchauffør (ledig)"],
      ["Bopæl", "Randers C"],
      ["Bil", "Intet køretøj"],
      ["Strafferegister", "Vold, 2009 (bøde og betinget dom)"],
    ],
    background: [
      "Blev bortvist på grund af mistanke om misbrug af firmaets brændstofkort. Han nægter og har fået fagforeningen til at gøre indsigelse.",
      "Fraskilt, far til to. Har ikke fået løn for december.",
      "Dømt for vold i 2009 efter et slagsmål på en bar. Ingen sager siden.",
    ],
    motive: "Var blevet fyret af afdøde og havde offentligt truet ham ved restaurantens dør samme aften.",
    statedAlibi:
      "På Bodega Sluppen fra kl. ca. 23:40 til lukketid kl. 02:10. Var udenfor og tale i telefon med sin søster et stykke tid omkring kl. 1.",
    findings: [
      {
        text: "Truede afdøde ved restaurantens dør kl. 23:31: »Det her skal du få betalt, Kragh.«",
        requiresAny: ["viewed:e-doorcam"],
        sources: ["e-doorcam"],
      },
      {
        text: "Bartenderen og hans kortbetalinger placerer ham på Bodega Sluppen kl. 23:44, 01:24 og 01:58.",
        requiresAny: ["viewed:e-bartender"],
        sources: ["e-bartender"],
      },
      {
        text: "Hans telefon var på RAN-C hele natten, og han talte med sin søster fra 00:58 til 01:16.",
        requiresAny: ["viewed:e-telco-kenneth"],
        sources: ["e-telco-kenneth"],
      },
      {
        text: "Fagforeningen dokumenterer, at flere af de omstridte tankninger skete, mens han var på tur i Tyskland.",
        requiresAny: ["viewed:e-fired"],
        sources: ["e-fired"],
      },
    ],
    contradictions: [],
    linkedItems: ["e-doorcam", "e-bartender", "e-telco-kenneth", "e-fired", "d-witness"],
  },
  {
    id: "sara",
    name: "Sara Holm",
    age: 28,
    portrait: "sara",
    role: "Disponent",
    relation: "Disponent hos Kragh Transport siden 2023. Planlægger chaufførernes ture og arbejder tæt sammen med direktøren.",
    personal: [
      ["Født", "30. januar 1998, Randers"],
      ["Stilling", "Disponent, Kragh Transport ApS"],
      ["Bopæl", "Toftebakken 3, 1. th., 8960 Randers SØ (Kristrup)"],
      ["Bil", "Rød Kia Picanto, CX 61 347"],
      ["Strafferegister", "Intet"],
    ],
    background: [
      "Uddannet i logistik. Fik jobbet som disponent i 2023 og er ifølge kolleger dygtig og meget pligtopfyldende.",
      "Bor alene i Kristrup. Har ofte kørt med direktøren til kundemøder.",
      "Var aftenens chauffør til julefrokosten og drak ikke.",
    ],
    motive: "Intet kendt motiv ved første afhøring.",
    statedAlibi: "Gik fra julefrokosten kl. 00:14, kørte fra P-huset direkte hjem til Kristrup og lå i seng inden kvart i et.",
    findings: [
      {
        text: "Hun og Jesper sendte sms'er til hinanden kl. 23:58, 00:01 og 00:49.",
        requiresAny: ["viewed:e-telco-jesper"],
        sources: ["e-telco-jesper"],
      },
      {
        text: "Hun havde et hemmeligt forhold til Jesper siden april og er godt tolv uger henne.",
        requiresAny: ["asked:sara.relationship"],
        sources: ["e-scan", "e-icloud"],
      },
      {
        text: "Kl. 23:58 afsluttede Jesper forholdet over sms. Kl. 00:49 skrev hun: »Jeg holder i P-huset. Jeg kører ikke før du kommer.«",
        requiresAny: ["viewed:e-icloud"],
        sources: ["e-icloud"],
      },
      {
        text: "Hun indrømmer at have samlet Jesper op kl. 01:02, men siger, at hun satte ham af ved broen ved Tørvebryggen kl. ca. 01:30.",
        requiresAny: ["sara_pickup"],
        sources: ["e-cctv-pickup"],
      },
      {
        text: "I hendes bil er fundet en splint af tjæret eg og mudder med vandpest – det samme som ved Kanobroen.",
        requiresAny: ["viewed:e-car-sara"],
        sources: ["e-car-sara"],
      },
    ],
    contradictions: [
      {
        text: "Hun siger, hun kørte direkte hjem kl. 00:16. Men hendes bil kørte ind i P-huset igen kl. 00:21 og først ud kl. 01:01.",
        requiresAny: ["viewed:e-phus-log"],
        sources: ["e-phus-log", "d-vehicles"],
      },
      {
        text: "Hun siger, hun satte Jesper af ved Tørvebryggen. Men hendes telefon var på masten ved Vasen fra 01:09 til 01:31 – og det var Jespers telefon også.",
        requires: ["viewed:e-telco-sara", "sara_pickup"],
        sources: ["e-telco-sara", "e-telco-jesper"],
      },
      {
        text: "Jespers telefon sendte kl. 01:47 en sms fra masten i Kristrup, hvor hun bor – på et tidspunkt, hvor hendes egen telefon også var der.",
        requires: ["viewed:e-telco-sara", "viewed:e-telco-jesper"],
        sources: ["e-telco-sara", "e-telco-jesper"],
      },
    ],
    linkedItems: ["e-telco-jesper", "e-phus-log", "e-cctv-pickup", "e-telco-sara", "e-icloud", "e-scan", "d-jetty", "e-car-sara", "e-party-photo"],
  },
];
