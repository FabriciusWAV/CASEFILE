import type { CaseSolution } from "@/types/case";

/**
 * THE FIXED TRUTH OF CASE 003.
 * Loaded via dynamic import only after the final report has been submitted.
 */
const solution: CaseSolution = {
  culpritId: "anders",
  motiveId: "silence",
  methodId: "bunker",
  answers: { time: "t1831", cover: "all" },
  decisiveItemIds: ["e-lastvideo-analysis", "d-dogsearch"],
  keyItemIds: [
    "e-cloud-rasmus",
    "e-lastvideo-analysis",
    "e-terrace-analysis",
    "e-telco-anders",
    "e-receipt",
    "e-phone-anders",
    "d-hitrun",
    "e-invoice",
    "d-dogsearch",
    "d-autopsy",
  ],
  keyItemNotes: {
    "e-cloud-rasmus": "Rasmus skrev til Anders kl. 17.52: »Jeg går ned til bunkerne. Kom hvis du vil snakke. Kun dig.« Samtalen var slettet på Anders' telefon – men lå stadig i Rasmus' iCloud.",
    "e-lastvideo-analysis": "Den sidste video kl. 18.31 viser, at Rasmus stod på bunkeren – ikke ved vandet – og at Anders' hund Bonnie kom løbende. Hans sidste ord var »Anders?«.",
    "e-terrace-analysis": "Thomas' video kl. 18.24 viste, at Anders, Bonnie og Anders' bil var væk. Sammen med Emils »Vi har aftalt hvad vi siger« brød den vennernes fælles alibi. Gruppechatten alene sagde ikke, hvem der kørte.",
    "e-telco-anders": "Anders' telefon var på masten ved klitterne og bunkerne 18:28–18:52 – præcis da Rasmus forsvandt. Hans 👍 i gruppechatten kl. 19.09 blev sendt fra Løkken.",
    "e-receipt": "Øllet – og de chips og den snus, vennerne bad om i chatten – blev købt kl. 19.06, med højst to i kø. »Der var kø« forklarede ikke en time og et kvarter.",
    "e-phone-anders": "2.800 skridt og 9 etager op mellem 18.20 og 19.00 – en tur op ad klitten. Samtalen med Rasmus blev slettet kl. 19.22.",
    "d-hitrun": "Flugtbilistsagen fra august 2024: en sølvgrå stationcar med skade på højre forlygte. Rasmus sad på passagersædet.",
    "e-invoice": "Anders' bil fik ny højre forlygte i Aalborg tre dage efter – betalt kontant, »rådyr«.",
    "d-dogsearch": "Rasmus lå under ca. 40 cm sand i læsiden af bunkeren, med blod på betonkanten og sorte hundehår på jakken.",
    "d-autopsy": "Kraniebrud efter et fald mod betonkanten, mærker efter et skub med to hænder – og intet sand i luftvejene: Han var død, før han blev dækket.",
  },
  headline: "Anders Bech skubbede Rasmus Krog ned fra bunkeren i klitkanten og gravede ham ned i sandet for at forhindre, at han gik til politiet med flugtbilistsagen fra 2024.",
  summary: [
    "I august 2024 kørte Anders Bech en cyklist ned på en landevej syd for Hjørring og kørte videre. Rasmus Krog sad ved siden af ham. Per Mølgaard overlevede med varige hjerneskader. Anders fik bilen repareret i Aalborg og betalte kontant, og Rasmus tav – i over et år.",
    "Rasmus kunne ikke bære det længere. På drengeturen fortalte han Anders, at han ville gå til politiet mandag, og at Anders kunne nå at melde sig selv først. Torsdag havde han skrevet til Per Mølgaards søn, Kim, at han sad i bilen. Kl. 17.52 lørdag skrev han til Anders: »Jeg går ned til bunkerne. Kom hvis du vil snakke. Kun dig.«",
    "Anders skrev i gruppechatten, at de manglede øl, og kørte selv med Bonnie til nedkørslen ved Løkken – så bilen ikke holdt ved stien. Han gik de 600 meter langs klitfoden til bunkerne. Kl. 18.31 filmede Rasmus solnedgangen til Louise, da Bonnie kom løbende. Oppe på bunkeren sagde Rasmus, at det var for sent: Sønnen vidste det allerede. Anders skubbede ham. Rasmus faldt 2,8 meter og slog baghovedet mod betonkanten.",
    "Anders gravede ham ned i læsiden af bunkeren, smed hans telefon og hue i havet og gik tilbage til bilen. Kl. 19.06 købte han øl, kl. 19.09 svarede han med en tommelfinger i gruppechatten – sendt fra Løkken – og kl. 19.22 slettede han samtalen med Rasmus. Han spulede sine støvler, ville vente med at ringe til politiet og tog selv sydpå, da de andre ledte mod nord. Søndag morgen fik han vennerne til at sige, at han havde været hjemme – for Simons skyld, sagde han.",
  ],
  reconstructionTitle: "Rekonstruktion – lørdag 10. oktober",
  reconstruction: [
    { time: "15:02", text: "Rasmus skriver til Anders, at han går til politiet mandag." },
    { time: "17:50", text: "Rasmus går fra sommerhuset mod stranden." },
    { time: "17:52", text: "»Jeg går ned til bunkerne. Kom hvis du vil snakke. Kun dig.«" },
    { time: "17:58", text: "Anders skriver i gruppechatten, at de mangler øl, og kører selv med Bonnie." },
    { time: "ca. 18.05–18.20", text: "Anders parkerer ved nedkørslen ved Løkken, sidder i bilen et kvarter og ringer til sin mor." },
    { time: "18:24", text: "Thomas filmer Simon og Emil på terrassen. Anders' bil er væk." },
    { time: "18:28–18:31", text: "Anders går langs klitfoden til bunkerne. Bonnie løber i forvejen." },
    { time: "18:31", text: "Rasmus' sidste video: »Bonnie? … Anders?«" },
    { time: "ca. 18.35–18.45", text: "Skænderi på bunkeren. Anders skubber Rasmus, der falder mod betonkanten og dør." },
    { time: "18:47", text: "Rasmus' telefon forsvinder fra nettet. Telefon og hue ryger i havet." },
    { time: "18:52–19:01", text: "Anders går tilbage til bilen." },
    { time: "19:06", text: "Anders køber øl, chips og snus i Løkken." },
    { time: "19:09", text: "Anders svarer »👍« i gruppechatten – fra masten i Løkken." },
    { time: "19:14–19:22", text: "Anders er tilbage i huset, spuler støvlerne og sletter samtalen med Rasmus." },
    { time: "21:05", text: "Eftersøgningen begynder. Anders tager sydpå – væk fra bunkerne." },
    { time: "Søn. 07:52", text: "Anders anmelder Rasmus savnet: »Vi var her alle fire hele aftenen.«" },
  ],
  cleared: {
    simon:
      "Simon havde slået sig med Rasmus og var den oplagte mistænkte – men de var forsonet lørdag morgen, og han skålede på terrassen kl. 18.24 og gik kun 347 skridt mellem 17.30 og 19.20. Han løj for gruppen, fordi Anders bildte ham ind, at det var for hans skyld – derfor sagde Emil, at aftalen var »for Simons skyld«.",
    louise:
      "Louise arver 1,2 mio. kr., men forsikringen var gensidig og oprettet ved huskøbet. Hun var på vagt i Hjørring, 25 km væk, og brugte sit kort 18:22 og 18:49. Hun løj om »rydde op« for at beskytte Rasmus' eftermæle.",
    thomas:
      "Thomas lånte Rasmus 40.000 kr., men pengene var aldrig et problem mellem dem. Han filmede på terrassen kl. 18.24 – og var den, hvis video brød vennernes løgn.",
    kim:
      "Kim havde det stærkeste motiv mod den, der sad i bilen, og han truede Rasmus. Men han stod i køkkenet i Løkken, kvitterede for bons 18:12 og 18:44, og hans telefon var aldrig ved klitterne. Han skrev, at han ville tage derud – men uanset rygepausens længde var der kun 32 minutter mellem bonsene til 2,2 km hver vej, og kl. 18.44 stod han ved grillen, mens Rasmus' telefon var ved bunkerne til 18.47.",
    emil:
      "Emil ville ringe til politiet lørdag aften og hadede løgnen. Han var på terrassen kl. 18.24 og var den første, der fortalte, hvordan Anders kom hjem.",
  },
  twist:
    "Alle fire venner løj for politiet – men kun én af dem vidste hvorfor. Den fælles forklaring, der skulle beskytte Simon, beskyttede i virkeligheden Anders. Og Rasmus' vane med at filme solnedgangen til Louise gjorde, at hans sidste ord nåede op i skyen, før telefonen ramte havet.",
};

export default solution;
