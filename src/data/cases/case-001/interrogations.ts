import type { Interrogation } from "@/types/case";

/**
 * Branching interrogations.
 * - A question becomes available when its conditions are met
 *   (`asked:<id>` for follow-ups, `viewed:<itemId>` for evidence-based questions).
 * - `setsFlags` unlocks evidence/documents/profile facts elsewhere in the case.
 * All answers are consistent with the case's fixed truth.
 */
export const interrogations: Interrogation[] = [
  /* ================================================================ */
  /* CAMILLA VEDEL                                                     */
  /* ================================================================ */
  {
    suspectId: "camilla",
    room: "Afhøringslokale 2, Nordsjællands Politi, Helsingør",
    intro:
      "Camilla Vedel er mødt frivilligt uden advokat. Hun er klædt i mørkt og virker fattet, men har tydeligvis ikke sovet.",
    questions: [
      {
        id: "camilla.lastseen",
        text: "Hvornår så eller talte du sidst med din mand?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Jeg så ham sidst ved morgenmaden fredag ved syvtiden. Jeg tog til pilates og derefter direkte ind til byen for at gøre klar til gallaen. Kl. halv fem ringede han og sagde, at han havde migræne og ikke kom." },
          { by: "suspect", text: "Det var ikke første gang. Han hadede de arrangementer. Men han lød … anspændt. Ikke syg. Anspændt." },
        ],
      },
      {
        id: "camilla.evening",
        text: "Hvor var du fredag aften og natten til lørdag?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "På Hotel Kongensgaard. Jeg var vært. Jeg ankom kl. lidt over halv seks, skiftede tøj på suiten og var nede i lobbyen kl. 18:40. Jeg holdt tale kl. 22:40 og var der til omkring 23:40." },
          { by: "suspect", text: "Så gik jeg op på suite 412 og sov der. Jeg tog en taxa hjem lørdag morgen og fandt ham." },
          { by: "note", text: "Hun ser ned i bordet, da hun nævner suiten." },
        ],
        setsFlags: ["camilla_suite"],
        leadNote: "Hotellets nøglekortlog for suite 412 er rekvireret.",
      },
      {
        id: "camilla.marriage",
        text: "Hvordan vil du beskrive jeres ægteskab?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Vi havde været gift i tolv år. Det var ikke længere … romantisk. Henrik var gift med sit firma. Men vi respekterede hinanden." },
          { by: "suspect", text: "Vi havde særeje. Det var hans ønske, og jeg skrev under. Det var aldrig et problem." },
        ],
      },
      {
        id: "camilla.mood",
        text: "Var der noget, der optog din mand i den sidste tid?",
        category: "Relation",
        requires: ["asked:camilla.lastseen"],
        answer: [
          { by: "suspect", text: "Han sad oppe om natten i arbejdsværelset med regnskaber. Han sagde, at nogen i firmaet 'tog ham for en idiot'. Han ville ikke sige hvem." },
          { by: "suspect", text: "Han nævnte, at han skulle til advokat Rasmussen mandag. Jeg troede, det handlede om firmaet." },
        ],
      },
      {
        id: "camilla.codes",
        text: "Hvem har nøgle og alarmkode til huset?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Henrik og jeg. Marta, vores husholderske – men hun er i Polen hos sin datter. Og Sofie, Henriks assistent, fordi hun ofte arbejdede hjemmefra hos ham." },
          { by: "suspect", text: "Mikkel havde engang en kode, men Henrik slettede den sidste år efter historien med ringen." },
          { by: "suspect", text: "Koden til pengeskabet kendte kun Henrik. Ikke engang jeg." },
        ],
      },
      {
        id: "camilla.insurance",
        text: "Du er begunstiget i en livsforsikring på 15 millioner kroner. Vidste du det?",
        category: "Beviser",
        requires: ["viewed:e-insurance"],
        answer: [
          { by: "suspect", text: "Selvfølgelig vidste jeg det. Den blev oprettet i 2019, da Henrik fik et hjerteflimmer-anfald. Det var hans idé – på grund af særejet." },
          { by: "suspect", text: "Hvis du tror, jeg ville slå min mand ihjel for penge, så tag til gallaen og spørg 180 mennesker, hvor jeg var, da han døde." },
          { by: "note", text: "Hun er vred, men ikke nervøs." },
        ],
      },
      {
        id: "camilla.cash",
        text: "Kuverten med kontanter i kommoden var tom. Hvad ved du om den?",
        category: "Beviser",
        requires: ["viewed:e-bureau"],
        answer: [
          { by: "suspect", text: "Henrik havde altid 20.000 kroner i den kuvert. 'Til nødstilfælde', sagde han." },
          { by: "suspect", text: "Mikkel vidste, hvor den lå. Det har han altid vidst." },
        ],
      },
      {
        id: "camilla.paternity",
        text: "Vi har fundet en faderskabsanalyse i din mands skrivebord. Kender du til den?",
        category: "Beviser",
        requires: ["viewed:e-paternity"],
        answer: [
          { by: "note", text: "Hun læser dokumentet to gange. Hun bliver bleg." },
          { by: "suspect", text: "Nej. Nej, det kender jeg ikke til. 'S.L.' … født 1995 …" },
          { by: "suspect", text: "Sofie? Herregud. Han har haft hende siddende i vores hjem i næsten fem år." },
          { by: "suspect", text: "Han har aldrig sagt et ord. Så det var det, mødet med Rasmussen handlede om." },
        ],
      },
      {
        id: "camilla.keycard",
        text: "Døren til suite 412 blev ikke åbnet efter kl. 18:02. Hvor sov du?",
        category: "Konfrontation",
        requires: ["viewed:e-keycard"],
        answer: [
          { by: "note", text: "Lang pause. Hun tager en dyb indånding." },
          { by: "suspect", text: "Jeg var hos Frederik. Frederik Holm. Han har et galleri på Østerbro. Det har stået på siden foråret." },
          { by: "suspect", text: "Jeg tog en taxa fra hotellet kvart i tolv og blev hos ham til om morgenen. Henrik vidste det ikke. Det var derfor, jeg løj. Ikke fordi jeg har gjort noget ved ham." },
          { by: "suspect", text: "I må gerne se min telefon." },
        ],
        setsFlags: ["camilla_affair"],
        leadNote: "Camilla Vedel har udleveret sin sms-tråd med Frederik Holm.",
      },
      {
        id: "camilla.jonas",
        text: "Så du Jonas Brandt til gallaen?",
        category: "Alibi",
        requires: ["asked:camilla.evening"],
        answer: [
          { by: "suspect", text: "Ja, ved bord 3. Han bød på auktionen – han ville gerne ses. Og han var med på billedet ved fotovæggen bagefter." },
          { by: "suspect", text: "Imellem? Det ved jeg ikke. Jeg stod på scenen og bagefter talte jeg med sponsorer. Der var 180 mennesker." },
        ],
      },
    ],
  },

  /* ================================================================ */
  /* MIKKEL VEDEL                                                      */
  /* ================================================================ */
  {
    suspectId: "mikkel",
    room: "Afhøringslokale 1, Nordsjællands Politi, Helsingør",
    intro:
      "Mikkel Vedel er mødt med sin advokat. Han sidder fremoverbøjet med hætten trukket ned, ryster let på det ene ben.",
    questions: [
      {
        id: "mikkel.lastseen",
        text: "Hvornår så du sidst din far?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Søndag. Til middag. Det var … fint." },
          { by: "note", text: "Han undgår øjenkontakt. Advokaten noterer." },
        ],
      },
      {
        id: "mikkel.evening",
        text: "Hvor var du fredag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Hjemme. Og så tog jeg på Bodega Ravnen på Nørrebrogade ved ti-tiden. Jeg var der til de lukkede. Spørg bartenderen." },
        ],
      },
      {
        id: "mikkel.relationship",
        text: "Hvordan var dit forhold til din far?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Han var skuffet over mig. Altid. Jeg droppede jura, og så var jeg ikke noget værd for ham." },
          { by: "suspect", text: "Men han var min far. Jeg ville aldrig gøre ham noget." },
        ],
      },
      {
        id: "mikkel.sms",
        text: "Din far skrev til dig kl. 21:52 fredag: »Jeg mente det, jeg sagde.« Hvad havde han sagt?",
        category: "Konfrontation",
        requires: ["viewed:e-sms-mikkel"],
        answer: [
          { by: "note", text: "Han kigger på sin advokat, der nikker." },
          { by: "suspect", text: "Okay. Jeg var der. Han havde selv skrevet, at jeg skulle komme ved 21-tiden. Jeg kom lidt over ni og var ude af døren igen ved tyve minutter i ti. Jeg løj, fordi jeg vidste, hvordan det ville se ud." },
          { by: "suspect", text: "Jeg bad ham om penge. Han sagde nej. Vi råbte. Så ringede jeg efter en taxa og kørte. Han var i live, da jeg gik – han skrev jo til mig bagefter!" },
        ],
        setsFlags: ["mikkel_admits"],
        leadNote: "Mikkel Vedel har indrømmet besøget. Taxaturen er rekvireret.",
      },
      {
        id: "mikkel.money",
        text: "Hvorfor havde du brug for penge?",
        category: "Baggrund",
        requiresAny: ["asked:mikkel.sms", "viewed:e-neighbour"],
        answer: [
          { by: "suspect", text: "Jeg skylder penge. Til nogle mennesker, man ikke skylder penge til. 410.000. Det startede med online poker og så … jeg lånte for at vinde det tilbage." },
          { by: "suspect", text: "De ville have det fredag. Far vidste det. Han sagde, han ville betale for behandling, men ikke for gælden." },
          { by: "suspect", text: "I kan se beskederne. Jeg er færdig med at lyve." },
        ],
        setsFlags: ["mikkel_debt"],
        leadNote: "Mikkel Vedel har udleveret beskederne fra sin långiver.",
      },
      {
        id: "mikkel.shout",
        text: "Naboen hørte dig råbe: »Så klarer jeg det selv!« Hvad betød det?",
        category: "Konfrontation",
        requires: ["viewed:e-neighbour"],
        requiresAny: ["asked:mikkel.sms", "asked:mikkel.money"],
        answer: [
          { by: "suspect", text: "At jeg ville klare det uden ham. At jeg ville sælge alt, hvad jeg havde, eller … ja. Tage det, jeg kunne." },
          { by: "note", text: "Han tøver ved sidste sætning." },
        ],
      },
      {
        id: "mikkel.cash",
        text: "Kuverten med 20.000 kroner i kommoden er tom, og dine fingeraftryk er på den.",
        category: "Konfrontation",
        requires: ["viewed:e-bureau"],
        requiresAny: ["asked:mikkel.sms", "asked:mikkel.shout", "viewed:d-forensic"],
        answer: [
          { by: "note", text: "Han lægger hovedet i hænderne." },
          { by: "suspect", text: "Ja. Jeg tog dem på vej ud. Han stod inde i arbejdsværelset. Jeg tog kuverten og gik." },
          { by: "suspect", text: "Jeg gav pengene til R's mand på Ravnen kl. elleve. Det var det, 'jeg klarer det selv' betød. Ikke … det andet." },
        ],
        setsFlags: ["mikkel_cash"],
      },
      {
        id: "mikkel.taxi",
        text: "Taxaen satte dig af på Nørrebrogade kl. 22:03. Hvad skete der derefter?",
        category: "Alibi",
        requires: ["viewed:e-taxi"],
        answer: [
          { by: "suspect", text: "Jeg gik direkte ind på Ravnen og blev der. Jeg betalte med kort hele natten – det kan I se." },
          { by: "suspect", text: "Bartenderen hedder Jens. Han smed mig ud kl. lidt i to." },
        ],
      },
      {
        id: "mikkel.alarm",
        text: "Kender du nogen af alarmkoderne til huset?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Nej. Far slettede min kode sidste år, efter jeg havde pantsat mors ring. Han skiftede også låsen. Jeg ringer på som en fremmed." },
        ],
      },
      {
        id: "mikkel.jonas",
        text: "Hvad ved du om din fars forhold til Jonas Brandt?",
        category: "Relation",
        requires: ["asked:mikkel.relationship"],
        answer: [
          { by: "suspect", text: "Jonas? Han var fars skygge. Den søn, han hellere ville have haft." },
          { by: "suspect", text: "Men i fredags, da vi skændtes, sagde far noget mærkeligt: 'Du er ikke den eneste, der lyver for mig. Jeg har fundet en rotte i mit eget regnskab.' Jeg troede, han bare ville såre mig." },
        ],
      },
    ],
  },

  /* ================================================================ */
  /* JONAS BRANDT                                                      */
  /* ================================================================ */
  {
    suspectId: "jonas",
    room: "Afhøringslokale 3, Nordsjællands Politi, Helsingør",
    intro:
      "Jonas Brandt er mødt i jakkesæt sammen med sin advokat, venlig og samarbejdsvillig. Han har på forhånd tilbudt at 'hjælpe med alt, hvad I har brug for'.",
    questions: [
      {
        id: "jonas.lastseen",
        text: "Hvornår så eller talte du sidst med Henrik Vedel?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Torsdag eftermiddag på kontoret. Vi gennemgik materialet til bestyrelsesmødet. Han var træt, men ellers sig selv." },
        ],
      },
      {
        id: "jonas.contact",
        text: "Havde du nogen form for kontakt med ham fredag?",
        category: "Baggrund",
        requires: ["asked:jonas.lastseen"],
        answer: [
          { by: "suspect", text: "Nej. Ikke et ord. Han arbejdede hjemmefra om eftermiddagen, og jeg havde travlt med årsbudgettet." },
          { by: "note", text: "Svaret kommer hurtigt." },
        ],
      },
      {
        id: "jonas.evening",
        text: "Hvor var du fredag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Til gallaen på Kongensgaard. Hele aftenen. Fra omkring 19:20 til efter midnat. Jeg repræsenterede firmaet, når Henrik ikke ville." },
          { by: "suspect", text: "Der er vel hundrede mennesker, der har set mig." },
        ],
      },
      {
        id: "jonas.transport",
        text: "Hvordan kom du til og fra gallaen?",
        category: "Alibi",
        requires: ["asked:jonas.evening"],
        answer: [
          { by: "suspect", text: "Jeg kørte selv i firmabilen og satte den i hotellets valet. Jeg tog en taxa hjem, fordi jeg havde fået et par glas. Bilen hentede jeg lørdag." },
        ],
        setsFlags: ["jonas_drove"],
        leadNote: "Hotellets valet-log er rekvireret.",
      },
      {
        id: "jonas.whole",
        text: "Var du i salen hele aftenen?",
        category: "Alibi",
        requires: ["asked:jonas.evening"],
        answer: [
          { by: "suspect", text: "Stort set. Jeg gik ud i lobbyen fra omkring kl. 22 til kvart over elleve. Jeg havde nogle opkald med vores partnere i Singapore – de er syv timer foran, så det var morgen der." },
          { by: "suspect", text: "Jeg missede desværre Camillas tale." },
        ],
        setsFlags: ["jonas_calls"],
        leadNote: "Teledata for Jonas Brandts mobil er rekvireret.",
      },
      {
        id: "jonas.relationship",
        text: "Hvordan var dit forhold til Henrik?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Vi har bygget firmaet sammen i 19 år. Han var min mentor. Min ven. Jeg har ikke sovet, siden jeg hørte det." },
          { by: "suspect", text: "Han kunne være hård. Men han var retfærdig." },
        ],
      },
      {
        id: "jonas.nordhavn",
        text: "Hvad er Nordhavn Freight Consulting ApS?",
        category: "Beviser",
        requiresAny: ["viewed:d-cvr", "viewed:d-it"],
        answer: [
          { by: "note", text: "Han retter på manchetterne." },
          { by: "suspect", text: "En rådgivningsleverandør. Ruteoptimering og havneforhandlinger. Helt normal drift." },
          { by: "suspect", text: "Kasper Mørk er min svoger, ja. Det er ikke ulovligt at bruge kompetente folk, man kender. Henrik vidste godt, hvem der stod bag." },
        ],
      },
      {
        id: "jonas.email",
        text: "Henrik sendte dig en mail kl. 15:12 fredag: »Kom forbi huset i aften kl. 22:30.«",
        category: "Konfrontation",
        requires: ["viewed:e-email-tonight"],
        answer: [
          { by: "suspect", text: "Den har jeg aldrig set. Jeg får 300 mails om dagen." },
        ],
      },
      {
        id: "jonas.email2",
        text: "Serverloggen viser, at mailen blev åbnet på din telefon kl. 15:19 og slettet permanent kl. 15:26.",
        category: "Konfrontation",
        requires: ["asked:jonas.email", "viewed:d-it"],
        answer: [
          { by: "note", text: "Pause. Han kigger på sin advokat for første gang." },
          { by: "suspect", text: "Jeg … så den måske. Henrik sendte tit den slags dramatiske beskeder. Jeg slettede den og besluttede at tage det med ham mandag. Jeg tog ikke derud." },
        ],
      },
      {
        id: "jonas.valet",
        text: "Du bad om din bil i valet kl. 22:02, og den blev afleveret igen kl. 23:18. Hvor kørte du hen?",
        category: "Konfrontation",
        requires: ["viewed:e-valet"],
        answer: [
          { by: "suspect", text: "Nå, ja. Det havde jeg glemt. Jeg kørte ud på kontoret i Nordhavn for at hente en mappe til en af sponsorerne. Det tog lidt længere tid end forventet." },
        ],
        setsFlags: ["jonas_office"],
        leadNote: "Adgangskontrollen på Vedel Maritimes hovedkontor er rekvireret.",
      },
      {
        id: "jonas.office",
        text: "Adgangskontrollen viser, at du forlod kontoret kl. 17:48 og ikke kom tilbage. Bygningen var tilkoblet fra kl. 19:30.",
        category: "Konfrontation",
        requires: ["viewed:e-office"],
        answer: [
          { by: "suspect", text: "Så kørte jeg en tur. Jeg havde brug for luft. Det har været et hårdt år." },
          { by: "note", text: "Han har sluttet hænderne sammen på bordet. Knoerne er hvide." },
        ],
      },
      {
        id: "jonas.anpr",
        text: "Din firmabil er registreret på Strandvejen mod nord kl. 22:21 og mod syd kl. 23:07 – få minutters kørsel fra Henriks hus.",
        category: "Konfrontation",
        requires: ["viewed:e-anpr"],
        answer: [
          { by: "suspect", text: "Strandvejen er en offentlig vej. Jeg kørte langs vandet. Jeg kom ikke i nærheden af huset." },
          { by: "suspect", text: "Jeg vil gerne tale med min advokat, før jeg svarer på mere om det." },
        ],
      },
      {
        id: "jonas.phone",
        text: "Teledata viser ingen opkald fra din telefon mellem 22:03 og 23:19, og telefonen var hele tiden ved Kongens Nytorv. Hvem talte du med i Singapore?",
        category: "Konfrontation",
        requires: ["viewed:e-phone-jonas"],
        requiresAny: ["asked:jonas.whole"],
        answer: [
          { by: "suspect", text: "Jeg … lod telefonen ligge i frakken i garderoben. Jeg brugte … det er ikke vigtigt." },
          { by: "note", text: "Han forklarer ikke, hvordan han førte opkald uden telefon." },
        ],
      },
      {
        id: "jonas.dna",
        text: "Der er fundet DNA fra en ukendt mand på det ene whiskyglas i arbejdsværelset. Vil du afgive en frivillig referenceprøve?",
        category: "Konfrontation",
        requires: ["viewed:d-forensic", "asked:jonas.anpr"],
        answer: [
          { by: "note", text: "Han ser på sin advokat, som ryster svagt på hovedet." },
          { by: "suspect", text: "Ikke i dag. Jeg har intet at skjule, men jeg vil først vide, hvad jeg egentlig er mistænkt for." },
          { by: "note", text: "Afslaget er noteret. Bliver han sigtet, kan en spytprøve udtages som legemsindgreb uden hans samtykke." },
        ],
      },
      {
        id: "jonas.code",
        text: "Sofie Lund sendte dig sin alarmkode til villaen den 2. oktober. Kan du huske den mail?",
        category: "Konfrontation",
        requires: ["viewed:e-email-code"],
        answer: [
          { by: "suspect", text: "Til bestyrelsesmiddagen? Ja, jeg lukkede cateringfolkene ind. Jeg har ikke tænkt på den kode siden." },
        ],
      },
      {
        id: "jonas.wet",
        text: "På fotoet kl. 23:21 er dine skuldre og sko våde. Det begyndte at regne kl. 22:15. Hvor havde du været?",
        category: "Konfrontation",
        requires: ["viewed:e-gala-2321"],
        answer: [
          { by: "suspect", text: "Jeg gik ud og røg. Det gør man til den slags arrangementer." },
          { by: "note", text: "Ifølge programmet (D-09) er gallaens rygeområde overdækket." },
        ],
      },
    ],
  },

  /* ================================================================ */
  /* SOFIE LUND                                                        */
  /* ================================================================ */
  {
    suspectId: "sofie",
    room: "Afhøringslokale 2, Nordsjællands Politi, Helsingør",
    intro:
      "Sofie Lund har grædt. Hun har medbragt sin kalender og en mappe med Henrik Vedels aftaler for den kommende uge, 'hvis det kan hjælpe'.",
    questions: [
      {
        id: "sofie.lastseen",
        text: "Hvornår så du sidst Henrik Vedel?",
        category: "Baggrund",
        answer: [
          { by: "suspect", text: "Fredag. Jeg arbejdede fra hans hjemmekontor fra lidt over et, fordi han ville have bestyrelsesmaterialet færdigt. Han kom hjem ved firetiden. Jeg kørte kl. halv seks." },
          { by: "suspect", text: "Han bad mig gå tidligt. Han sagde, han havde 'en ubehagelig samtale' i aften og ville være alene. Han sagde ikke med hvem." },
        ],
      },
      {
        id: "sofie.evening",
        text: "Hvor var du fredag aften?",
        category: "Alibi",
        answer: [
          { by: "suspect", text: "Hjemme i Valby. Jeg talte i telefon med min mor i Aarhus i næsten to timer. Hun har det ikke så godt for tiden." },
        ],
        setsFlags: ["sofie_alibi"],
        leadNote: "Teledata for Sofie Lunds mobil er rekvireret.",
      },
      {
        id: "sofie.relationship",
        text: "Hvordan var dit forhold til Henrik?",
        category: "Relation",
        answer: [
          { by: "suspect", text: "Rent professionelt. Han var en god chef. Krævende, men fair." },
          { by: "note", text: "Hun drejer på en ring på sin finger." },
        ],
      },
      {
        id: "sofie.weeks",
        text: "Hvad optog Henrik i de sidste uger?",
        category: "Baggrund",
        requires: ["asked:sofie.lastseen"],
        answer: [
          { by: "suspect", text: "Regnskabet. Han bad mig i oktober om stille og roligt at finde alle fakturaer fra en leverandør, der hedder Nordhavn Freight Consulting. Jeg måtte ikke sige det til nogen – heller ikke økonomiafdelingen." },
          { by: "suspect", text: "Fredag eftermiddag sad han selv og ledte dem frem i økonomisystemet, da jeg gik. Han var meget stille." },
        ],
        setsFlags: ["sofie_nordhavn"],
        leadNote: "Nordhavn Freight Consulting ApS er slået op i CVR.",
      },
      {
        id: "sofie.alarm",
        text: "Alarmen blev tilkoblet med din personlige kode kl. 23:01 fredag aften.",
        category: "Konfrontation",
        requires: ["viewed:e-alarmlog"],
        answer: [
          { by: "note", text: "Hun stivner." },
          { by: "suspect", text: "Det er umuligt. Jeg var hjemme. Jeg talte med min mor. Check min telefon – check hvad som helst." },
        ],
      },
      {
        id: "sofie.whoknows",
        text: "Hvem andre kender din alarmkode?",
        category: "Beviser",
        requires: ["asked:sofie.alarm"],
        answer: [
          { by: "suspect", text: "Henrik, selvfølgelig. Og … åh gud. Jonas. Jeg sendte den til Jonas i oktober, da han skulle lukke cateringfirmaet ind til bestyrelsesmiddagen. På mail. Jeg fik aldrig skiftet den." },
          { by: "suspect", text: "Ellers ingen. Jeg har aldrig skrevet den ned." },
        ],
        setsFlags: ["sofie_code"],
        leadNote: "Mailen med alarmkoden er sikret fra firmaets mailserver.",
      },
      {
        id: "sofie.paternity",
        text: "Vi har fundet en faderskabsanalyse mellem 'H.V.' og 'S.L., født 1995'.",
        category: "Konfrontation",
        requires: ["viewed:e-paternity"],
        answer: [
          { by: "note", text: "Lang tavshed. Så nikker hun." },
          { by: "suspect", text: "Han var min far. Min mor fortalte mig det, da jeg var 26. De havde et kort forhold i 1994, da han var i Aarhus for at åbne en filial. Han vidste ikke, at hun blev gravid." },
          { by: "suspect", text: "Jeg søgte jobbet for at lære ham at kende, før jeg sagde noget. Jeg fortalte ham det i august. Han bad om testen. Da resultatet kom, græd han." },
        ],
        setsFlags: ["sofie_daughter"],
      },
      {
        id: "sofie.will",
        text: "Henrik skulle mødes med sin advokat mandag om et nyt testamente. Vidste du det?",
        category: "Beviser",
        requires: ["asked:sofie.paternity"],
        answer: [
          { by: "suspect", text: "Ja. Han ville anerkende mig officielt og skrive mig ind i testamentet. Jeg bad ham om at lade være. Jeg ville ikke have hans penge – jeg ville have en far." },
          { by: "suspect", text: "Nu sker det aldrig. Han nåede ikke at skrive under. For alle andre er jeg bare hans sekretær." },
          { by: "note", text: "Uden anerkendelse og nyt testamente må Sofie Lund føre en faderskabssag ved retten for overhovedet at kunne arve – en lang og usikker proces. Hun stod til at tabe – ikke vinde – på hans død før mandag." },
        ],
      },
      {
        id: "sofie.printer",
        text: "Henrik printede 14 sider kl. 18:52. Siderne er forsvundet. Ved du, hvad det var?",
        category: "Beviser",
        requires: ["viewed:e-printer"],
        answer: [
          { by: "suspect", text: "Det må have været fakturaoversigten for Nordhavn Freight Consulting. Det var dem, han sad med, da jeg gik." },
          { by: "suspect", text: "Han ville have dem på papir. Han sagde: 'Nogle mennesker skal se det sort på hvidt.'" },
        ],
      },
      {
        id: "sofie.jonas",
        text: "Hvordan var forholdet mellem Henrik og Jonas Brandt i den sidste tid?",
        category: "Relation",
        requires: ["asked:sofie.weeks"],
        answer: [
          { by: "suspect", text: "Koldere. Henrik holdt op med at invitere Jonas til frokost. I torsdags lukkede han døren, da Jonas kom ind." },
          { by: "suspect", text: "Jonas spurgte mig i sidste uge, om Henrik 'havde rodet i bogholderiet'. Jeg sagde, at det vidste jeg ikke noget om." },
        ],
      },
    ],
  },
];
