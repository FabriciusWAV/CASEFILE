import type { CaseSolution } from "@/types/case";

/**
 * THE FIXED TRUTH OF CASE 002.
 * Loaded via dynamic import only after the final report has been submitted.
 */
const solution: CaseSolution = {
  culpritId: "sara",
  motiveId: "rejection",
  methodId: "jetty",
  answers: { place: "jetty", time: "t0119", help: "none" },
  decisiveItemIds: ["e-telco-sara", "d-jetty", "e-car-sara"],
  keyItemIds: [
    "d-autopsy",
    "e-splinters",
    "e-telco-jesper",
    "d-mast",
    "e-sms-maria",
    "d-jetty",
    "e-phus-log",
    "e-cctv-pickup",
    "e-telco-sara",
    "e-car-sara",
    "e-icloud",
  ],
  keyItemNotes: {
    "d-autopsy": "Jesper var i live, men bevidstløs, da han kom i vandet. Hovedskaden indeholdt træ, og fingermærkerne på armene stammede fra en lille hånd.",
    "e-splinters": "Tjæret eg og ferskvandsplanter: Han gik ikke i vandet fra en kaj i havnen, men fra en gammel træbro opstrøms.",
    "e-telco-jesper": "Telefonen var på masten ved Vasen kl. 01:19 og 01:23 og på masten i Kristrup kl. 01:47 – aldrig ved havnen efter kl. 01.",
    "d-mast": "Mastoversigten viser, at en telefon ved havnen ville have brugt RAN-C, ikke RAN-V.",
    "e-sms-maria": "Sms'en kl. 01:47 var skrevet med store bogstaver og punktum – Jesper skrev aldrig sådan. Den skulle få Maria til ikke at lede efter ham.",
    "d-jetty": "Blod og hår på Kanobroens afslåede kant – og en rød akrylnegl mellem plankerne.",
    "e-phus-log": "Saras bil kørte ud kl. 00:16, ind igen kl. 00:21 og ud kl. 01:01. Hun kørte ikke hjem.",
    "e-cctv-pickup": "Kl. 01:02 steg Jesper ind i en lille bil ved P-husets udkørsel – et minut efter, at Saras bil kørte ud.",
    "e-telco-sara": "Saras telefon fulgte Jespers: Vasen 01:09–01:31, Kristrup fra 01:41.",
    "e-car-sara": "Splinten af tjæret eg og mudderet med vandpest i førersidens gulvmåtte placerer Sara på Kanobroen.",
    "e-icloud": "Kl. 23:58 afsluttede Jesper forholdet over sms. Kl. 00:49: »Jeg holder i P-huset. Jeg kører ikke før du kommer.«",
  },
  headline: "Sara Holm skubbede Jesper Kragh i Gudenåen ved Kanobroen og lod ham drukne, efter at han havde afsluttet deres forhold.",
  summary: [
    "Disponent Sara Holm og Jesper Kragh havde haft et hemmeligt forhold siden april. Hun var godt tolv uger henne, og han havde lovet at gå fra Maria inden jul. Fredag kl. 23:58, midt i julefrokosten, skrev han i stedet, at han og Maria ville prøve igen for børnenes skyld – og at det var slut.",
    "Sara forlod restauranten kl. 00:14 og kørte ud af P-huset, men vendte om efter fem minutter og ventede i bilen. Kl. 00:49 skrev hun, at hun ikke ville køre, før han kom. Jesper gik alene kl. 00:52 og ringede til Maria for at blive hentet. Da hun sagde nej, steg han kl. 01:02 ind i Saras bil.",
    "Sara kørte ham til kolonihaverne ved Vasen, hvor de tidligere havde mødtes. På Kanobroen skændtes de. Kl. 01:19 afviste Jesper et opkald fra Maria. Da han ville gå, greb Sara ham i begge arme, og i håndgemænget skubbede hun ham. Han faldt baglæns, slog baghovedet mod brokanten og gled bevidstløs ud i det kolde vand. Kl. 01:23 ringede Maria igen. Ingen svarede.",
    "Sara ringede ikke efter hjælp. Hun samlede hans telefon op fra broen og kørte hjem til Kristrup. Kl. 01:47 skrev hun fra hans telefon til Maria, at han sov hos Nikolaj, og slukkede den. Strømmen førte Jesper gennem byen og ind i havnen, hvor han blev fundet om morgenen – ved den kaj, der passede med patruljens teori om et fald på vejen hjem.",
  ],
  reconstructionTitle: "Rekonstruktion – natten til lørdag 5. december",
  reconstruction: [
    { time: "23:58", text: "Jesper afslutter forholdet til Sara over sms." },
    { time: "00:14–00:21", text: "Sara går, kører ud af P-huset og vender om efter fem minutter." },
    { time: "00:49", text: "Sara skriver: »Jeg holder i P-huset. Jeg kører ikke før du kommer.«" },
    { time: "00:52", text: "Jesper går alene fra Pakhus 9." },
    { time: "00:58", text: "Jesper ringer til Maria og beder hende hente ham. Hun siger nej." },
    { time: "01:02", text: "Jesper stiger ind i Saras bil ved P-husets udkørsel." },
    { time: "01:08–01:11", text: "Ankomst til grusparkeringen ved Vasen. De går ned til Kanobroen." },
    { time: "01:09", text: "Maria fortryder og kører ind til byen for at hente Jesper." },
    { time: "01:19", text: "Jesper afviser Marias opkald midt i skænderiet." },
    { time: "ca. 01:20", text: "Sara griber ham i armene og skubber ham. Han slår hovedet mod brokanten og falder bevidstløs i åen." },
    { time: "01:23", text: "Marias opkald ringer ud. Jesper er i vandet." },
    { time: "01:33–01:42", text: "Sara kører hjem til Kristrup med Jespers telefon." },
    { time: "01:47", text: "Falsk livstegn: »Sover hos Nikolaj i nat. Ring ikke, jeg har det fint.«" },
    { time: "01:49", text: "Telefonen slukkes." },
    { time: "07:55", text: "Jesper findes i havnen ved Bådevænget." },
  ],
  cleared: {
    maria:
      "Maria løj om, at hun sov, fordi hun skammede sig over at have efterladt børnene alene. Hendes bil holdt ved Pakhus 9, mens hun ringede kl. 01:19 og 01:23 – og var aldrig vest for broen. Hun ville hente ham hjem.",
    nikolaj:
      "Nikolaj løj om taxaen for at skjule en spirituskørsel, der kunne koste ham hans CE-kørekort. Han var hjemme i Vorup fra kl. 00:47 og sad og betjente sit tv, mens Jesper gik i vandet. Sms'en om, at Jesper sov hos ham, var Saras påfund.",
    kenneth:
      "Kenneth havde det stærkeste motiv og truede Jesper offentligt – og han var den eneste, der talte sandt fra begyndelsen. Han stod uden for Bodega Sluppen og talte med sin søster fra 00:58 til 01:16 og betalte en øl kl. 01:24. Kanobroen ligger over en halv times gang væk.",
  },
  twist:
    "Det var ikke en ulykke, og Jesper døde ikke dér, hvor han blev fundet. Den sms, der skulle vise, at han var i live kl. 01:47, beviste i stedet, hvor hans telefon var – og hvem den fulgtes med. Og den mest oplagte mistænkte var den eneste, der aldrig løj.",
};

export default solution;
