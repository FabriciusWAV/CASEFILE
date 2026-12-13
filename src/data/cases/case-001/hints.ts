import type { CaseHint } from "@/types/case";

/**
 * Hints follow the intended path through the case, in order. The player is offered
 * the first hint whose `when` is met and whose `done` is not. Wording stays neutral:
 * a hint points at material and questions, never at the culprit.
 */
export const hints: CaseHint[] = [
  {
    id: "h-time",
    title: "Hvornår døde Henrik?",
    done: { requires: ["viewed:e-smartwatch", "viewed:d-autopsy"] },
    nudge: "Før du ser på alibier, skal du vide, hvornår det skete. Hvilket materiale kan sige noget præcist om tidspunktet?",
    concrete: "Åbn E-07 (afdødes smartur) under Beviser og D-02 (obduktionsrapporten) under Dokumenter, og sammenlign tidspunkterne.",
  },
  {
    id: "h-breakin",
    title: "Var det et indbrud?",
    done: { requires: ["viewed:d-forensic", "viewed:d-alarm"] },
    nudge: "Gerningsstedet ligner et indbrud. Men passer sporene og alarmen sammen med den forklaring?",
    concrete: "Læs D-03 (kriminalteknisk rapport) om terrassedøren (E-02), og læs E-08 (alarmloggen) sammen med D-04 (udtalelsen fra alarmfirmaet). Hvordan kom gerningspersonen ind og ud?",
  },
  {
    id: "h-code",
    title: "Hvem kunne slå alarmen til?",
    when: { requires: ["viewed:e-alarmlog"] },
    done: { requires: ["viewed:e-email-code"] },
    nudge: "Alarmen blev slået til med en bestemt persons kode. Spørg den person, hvem der ellers kunne kende den.",
    concrete: "Afhør Sofie Lund om alarmkoden (spørgsmålet om kl. 23:01), og spørg derefter: »Hvem andre kender din alarmkode?«",
  },
  {
    id: "h-car",
    title: "Hvem forlod gallaen?",
    done: { requires: ["viewed:e-valet"] },
    nudge: "Mange har et alibi på Hotel Kongensgaard. Men et alibi i en sal med 180 gæster er ikke vandtæt. Hvem kunne være kørt derfra?",
    concrete: "Spørg Jonas Brandt »Hvor var du fredag aften?« og derefter »Hvordan kom du til og fra gallaen?«. Det åbner E-19 (valet-loggen).",
  },
  {
    id: "h-route",
    title: "Hvor kørte bilen hen?",
    when: { requires: ["viewed:e-valet"] },
    done: { requires: ["viewed:e-anpr"] },
    nudge: "Valet-loggen viser, hvornår en bil blev hentet og afleveret. Kan nogen kilde vise, hvor den var imellem?",
    concrete: "Åbn E-20 (ANPR-registreringer), og brug fanen Alibi på efterforskningskortet til at se, om køretiden til Kystlunden passer.",
  },
  {
    id: "h-phone",
    title: "Var han i salen hele aftenen?",
    done: { requires: ["viewed:e-phone-jonas"] },
    nudge: "Telefoner logger, hvor de er. Spørg ind til, hvor gæsterne var mellem talerne.",
    concrete: "Spørg Jonas Brandt »Hvor var du fredag aften?« og derefter »Var du i salen hele aftenen?«. Det åbner E-21 (teledata fra hans mobil).",
  },
  {
    id: "h-motive",
    title: "Hvad var motivet?",
    done: { requires: ["viewed:d-it", "viewed:d-cvr"] },
    nudge: "Henrik sad oppe om natten med regnskaber og mente, at nogen i firmaet snød ham. Følg pengene.",
    concrete: "Spørg Sofie Lund »Hvornår så du sidst Henrik Vedel?« og derefter »Hvad optog Henrik i de sidste uger?«, og læs D-06 (IT-forensisk rapport) og D-07 (CVR-udtræk for Nordhavn Freight Consulting).",
  },
  {
    id: "h-invite",
    title: "Hvorfor blev Henrik hjemme?",
    when: { requires: ["viewed:d-it"] },
    done: { requires: ["viewed:e-email-tonight"] },
    nudge: "Henrik meldte afbud til gallaen med migræne. Måske ventede han nogen. IT-undersøgelsen har gendannet slettede mails.",
    concrete: "Åbn E-23 (den gendannede mail »I aften«) under Beviser, og se, hvem der skrev den, og hvornår.",
  },
  {
    id: "h-report",
    title: "Saml sagen",
    nudge: "Du har det vigtigste materiale. Byg din teori på efterforskningstavlen: hvem, hvorfor, hvordan – og hvilket bevis binder det sammen?",
    concrete: "Stil dig selv tre spørgsmål: Hvem havde både adgang til alarmkoden og mulighed for at forlade gallaen? Hvem havde mest at tabe, hvis Henrik gik til advokat mandag? Udfyld så slutrapporten med det afgørende bevis og de understøttende beviser.",
  },
];
