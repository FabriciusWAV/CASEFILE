import type { CaseSolution } from "@/types/case";

/**
 * THE FIXED TRUTH OF CASE 001.
 * This module is only loaded via dynamic import after the final report
 * has been submitted, so it is split into its own chunk and never rendered before.
 */
const solution: CaseSolution = {
  culpritId: "jonas",
  motiveId: "embezzlement",
  methodId: "staged-visitor",
  answers: { time: "t2250", exit: "front" },
  decisiveItemIds: ["e-alarmlog", "d-alarm", "e-email-tonight", "e-valet", "e-anpr"],
  keyItemIds: [
    "e-email-tonight",
    "e-valet",
    "e-anpr",
    "e-phone-jonas",
    "e-alarmlog",
    "d-alarm",
    "e-email-code",
    "e-smartwatch",
    "d-forensic",
    "e-gala-2321",
    "d-it",
  ],
  keyItemNotes: {
    "e-email-tonight": "Henrik inviterede Jonas til villaen kl. 22.30. Jonas åbnede mailen og slettede den – og løj om enhver kontakt fredag.",
    "e-valet": "Jonas forlod hotellet i sin bil kl. 22.02 og kom tilbage kl. 23.18 – præcis det tidsrum, hvor Henrik døde.",
    "e-anpr": "Firmabilen blev registreret på vej mod villaen kl. 22.21 og tilbage kl. 23.07 – seks minutter efter, at alarmen blev tilkoblet, præcis hvad turen fra Kystlunden tager.",
    "e-phone-jonas": "Telefonen lå i garderoben ved Kongens Nytorv. Ingen opkald til Singapore – alibiet var konstrueret.",
    "e-alarmlog": "Alarmen blev tilkoblet kl. 23.01 med Sofies kode, mens Sofie talte i telefon i Valby.",
    "d-alarm": "Glasbrudsdetektoren var aktiv efter 23.01 og registrerede intet: ruden var knust, før alarmen blev tilkoblet. Indbruddet var iscenesat af den, der forlod huset.",
    "e-email-code": "Jonas havde Sofies alarmkode på mail siden 2. oktober.",
    "e-smartwatch": "Pulsdata fastlægger dødstidspunktet til 22.50–22.52 – efter Mikkel var kørt, og mens Camilla stod på scenen.",
    "d-forensic": "Ruden blev knust indefra, glas B var aftørret, og den våde lædersål str. 44–45 kom ind efter regnen.",
    "e-gala-2321": "Jonas var gennemvåd kl. 23.21, selv om gallaens rygeområde er overdækket.",
    "d-it": "Henrik havde afdækket 11,42 mio. kr. i fiktive fakturaer godkendt af Jonas – og ville anmelde det mandag.",
  },
  headline: "Jonas Brandt dræbte Henrik Vedel for at skjule et underslæb på 11,42 mio. kr.",
  summary: [
    "Siden marts 2025 havde økonomidirektør Jonas Brandt godkendt 37 fiktive fakturaer fra Nordhavn Freight Consulting ApS – et tomt selskab ejet af hans svoger, Kasper Mørk. I alt blev 11,42 mio. kr. trukket ud af Vedel Maritime.",
    "Henrik Vedel opdagede svindlen i oktober. Fredag eftermiddag skrev han til Jonas og bad ham komme til villaen kl. 22.30, efter at han havde vist sig til gallaen. Han meldte selv afbud til gallaen for at være alene. Mandag ville han gå til advokat og politi.",
    "Jonas brugte gallaen som alibi. Han lod sin telefon ligge i frakken i garderoben, bad om bilen i valet kl. 22.02 og kørte til Hellerup. Henrik lukkede ham ind ad hoveddøren, skænkede to glas whisky i arbejdsværelset og åbnede kl. 22.38 pengeskabet, hvor han opbevarede de printede fakturaer. Kl. ca. 22.50 – da Henrik vendte sig mod reolen – slog Jonas ham to gange i baghovedet med bronzestatuetten.",
    "Derefter iscenesatte han et indbrud: Han tog fakturaerne og urene fra det åbne pengeskab, rev skufferne ud, tørrede sit glas af og knuste terrassedørens rude indefra. På vej ud tilkoblede han alarmen med Sofie Lunds kode, som han havde fået på mail i oktober – i den tro, at et tilkoblet hus ville få indbruddet til at se ud, som om det skete senere på natten.",
    "Det blev hans fejl: Glasbrudsdetektoren var aktiv fra 23.01 og registrerede intet. Ruden var altså knust, mens huset var frakoblet – af den person, der tilkoblede alarmen og gik ud ad hoveddøren. DNA-profilen fra kanten af glas B kan nu sammenholdes med en referenceprøve fra Jonas Brandt.",
  ],
  reconstructionTitle: "Rekonstruktion – fredag 6. november",
  reconstruction: [
    { time: "15:12", text: "Henrik mailer Jonas: »Kom forbi huset i aften kl. 22.30.« Jonas læser den 15:19 og sletter den 15:26." },
    { time: "16:31", text: "Henrik melder afbud til gallaen med en påstået migræne." },
    { time: "18:52", text: "Henrik printer fakturaoversigten for Nordhavn Freight Consulting." },
    { time: "21:05–21:41", text: "Mikkel besøger sin far, bliver nægtet penge, tager 20.000 kr. fra kommoden og kører i taxa." },
    { time: "22:02", text: "Jonas beder om bilen i valet og efterlader telefonen i garderoben." },
    { time: "22:21", text: "ANPR registrerer bilen på Strandvejen mod nord. Det er begyndt at regne." },
    { time: "22:27", text: "Jonas parkerer på hjørnet ved Kystlunden og går gennem regnen til hoveddøren. Henrik lukker ham ind." },
    { time: "22:30–22:48", text: "Samtale i arbejdsværelset med to glas whisky. Kl. 22.38 åbner Henrik pengeskabet og konfronterer ham med de printede fakturaer." },
    { time: "22:49–22:51", text: "Jonas slår Henrik ned bagfra med bronzestatuetten. Henriks puls topper og falder." },
    { time: "22:52–23:01", text: "Jonas iscenesætter indbruddet, tager fakturaer, ure og statuetten og tilkobler alarmen med Sofies kode." },
    { time: "23:07", text: "ANPR registrerer bilen på vej tilbage mod byen." },
    { time: "23:18–23:21", text: "Bilen afleveres i valet. Jonas henter telefonen og stiller sig gennemblødt op ved fotovæggen." },
  ],
  cleared: {
    camilla:
      "Camilla løj om at sove på hotellet for at skjule sin affære med Frederik Holm. Men hun stod på scenen kl. 22.40–22.52 – netop da Henrik døde – og blev fotograferet før og efter.",
    mikkel:
      "Mikkel løj om sit besøg og stjal 20.000 kr. Men faderen var i live kl. 21.52, efter Mikkel var kørt, og bartenderen og bodegaens kamera placerer Mikkel på Bodega Ravnen på Nørrebro fra 22.05 til 01.52. Hans sko var tørre, og DNA'et på glas B er ikke hans.",
    sofie:
      "Sofies kode blev brugt kl. 23.01, men hun talte i telefon fra Valby fra 22.08 til 23.57. Hun stod tilmed til at tabe på Henriks død: Uden anerkendelse af faderskabet og det nye testamente må hun føre en usikker faderskabssag for overhovedet at kunne arve.",
  },
  twist:
    "Indbruddet var iscenesat indefra – og gallaen, der skulle være det perfekte alibi, var netop det, Henrik selv havde foreslået som dække for mødet. Det tilkoblede alarmanlæg, som skulle styrke indbrudsteorien, blev det bevis, der fældede gerningspersonen.",
};

export default solution;
