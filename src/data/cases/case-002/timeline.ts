import type { TimelineEvent } from "@/types/case";

/**
 * Events without conditions appear once one of their sources has been viewed.
 * `claim` = a person's own statement, `verified` = backed by documentation.
 */
export const timeline: TimelineEvent[] = [
  { id: "t01", at: "2026-12-04T18:30", title: "Julefrokosten begynder på Pakhus 9", detail: "19 gæster fra Kragh Transport ApS.", category: "Bevægelse", kind: "verified", people: ["jesper", "nikolaj", "sara"], sources: ["d-witness"] },
  { id: "t02", at: "2026-12-04T22:40", title: "Jesper og Nikolaj skændes om salget", detail: "»Det sker over mit lig.« Flere gæster hører det.", category: "Kommunikation", kind: "verified", people: ["jesper", "nikolaj"], sources: ["d-witness"] },
  { id: "t03", at: "2026-12-04T23:10", title: "Fællesfoto fra julefrokosten", detail: "Jesper i midten. Sara Holm med lange, røde negle.", category: "Fund", kind: "verified", people: ["jesper", "nikolaj", "sara"], sources: ["e-party-photo"] },
  { id: "t04", at: "2026-12-04T23:31", title: "Kenneth Bach truer Jesper ved døren", detail: "»Det her skal du få betalt, Kragh.« Ingen fysisk kontakt. Kenneth går op mod midtbyen kl. 23.36.", category: "Overvågning", kind: "verified", people: ["jesper", "kenneth"], sources: ["e-doorcam"] },
  { id: "t05", at: "2026-12-04T23:44", title: "Kenneth betaler på Bodega Sluppen", detail: "Kortbetaling 45 kr.", category: "Bevægelse", kind: "verified", people: ["kenneth"], sources: ["e-bartender"] },
  { id: "t06", at: "2026-12-04T23:58", title: "Jesper sms'er til Sara Holm", detail: "Teledata viser kun, at der blev sendt en sms.", category: "Kommunikation", kind: "verified", people: ["jesper", "sara"], sources: ["e-telco-jesper"] },
  { id: "t07", at: "2026-12-04T23:59", title: "Indhold: Jesper afslutter forholdet", detail: "»maria og jeg prøver igen for børnenes skyld … det er slut, undskyld«", category: "Kommunikation", kind: "verified", people: ["jesper", "sara"], sources: ["e-icloud"] },
  { id: "t08", at: "2026-12-05T00:01", title: "Sara svarer: »Jeg skal tale med dig I AFTEN«", detail: "Sms fra Sara Holm til Jesper.", category: "Kommunikation", kind: "verified", people: ["sara", "jesper"], sources: ["e-telco-jesper", "e-icloud"] },
  { id: "t09", at: "2026-12-05T00:16", title: "Saras bil kører ud af P-huset", detail: "CX 61 347, udkørsel.", category: "Overvågning", kind: "verified", people: ["sara"], sources: ["e-phus-log"] },
  { id: "t10", at: "2026-12-05T00:17", title: "Sara: »Kørte direkte hjem til Kristrup«", detail: "I seng kl. ca. 00.40.", category: "Bevægelse", kind: "claim", people: ["sara"], sources: [], requires: ["asked:sara.night"] },
  { id: "t11", at: "2026-12-05T00:21", title: "Saras bil kører ind i P-huset igen", detail: "CX 61 347, indkørsel fem minutter efter udkørslen.", category: "Overvågning", kind: "verified", people: ["sara"], sources: ["e-phus-log"] },
  { id: "t12", at: "2026-12-05T00:30", title: "Nikolaj: »Tog en taxa hjem«", detail: "Til Vorup ved halv et-tiden.", category: "Bevægelse", kind: "claim", people: ["nikolaj"], sources: [], requires: ["asked:nikolaj.night"] },
  { id: "t13", at: "2026-12-05T00:41", title: "Nikolajs bil kører ud af P-huset", detail: "DP 27 553. Ingen taxatur er registreret.", category: "Overvågning", kind: "verified", people: ["nikolaj"], sources: ["e-phus-log"] },
  { id: "t14", at: "2026-12-05T00:44", title: "Jespers sidste bestilling i baren", detail: "To snapse og en fadøl.", category: "Offer", kind: "verified", people: ["jesper"], sources: ["e-bar-receipt"] },
  { id: "t15", at: "2026-12-05T00:47", title: "Nikolajs telefon på masten i Vorup", detail: "RAN-S resten af natten.", category: "Teknik", kind: "verified", people: ["nikolaj"], sources: ["e-telco-nikolaj"] },
  { id: "t16", at: "2026-12-05T00:49", title: "Sara: »Jeg holder i P-huset«", detail: "»Jeg kører ikke før du kommer.«", category: "Kommunikation", kind: "verified", people: ["sara", "jesper"], sources: ["e-telco-jesper", "e-icloud"] },
  { id: "t17", at: "2026-12-05T00:51", title: "Nikolajs tv tændes", detail: "Streaming med pauser og spolinger til 02.41.", category: "Teknik", kind: "verified", people: ["nikolaj"], sources: ["e-stream-nikolaj"] },
  { id: "t18", at: "2026-12-05T00:52", title: "Jesper går alene fra Pakhus 9", detail: "Med telefonen i hånden, mod øst. »Jeg går hjem.«", category: "Offer", kind: "verified", people: ["jesper"], sources: ["e-doorcam", "d-witness"] },
  { id: "t19", at: "2026-12-05T00:58", title: "Jesper ringer til Maria", detail: "41 sekunder. Han beder hende hente ham.", category: "Kommunikation", kind: "verified", people: ["jesper", "maria"], sources: ["e-telco-jesper"] },
  { id: "t20", at: "2026-12-05T00:59", title: "Kenneth taler med sin søster uden for Sluppen", detail: "Opkald 00:58–01:16 på RAN-C.", category: "Kommunikation", kind: "verified", people: ["kenneth"], sources: ["e-telco-kenneth"] },
  { id: "t21", at: "2026-12-05T01:01", title: "Saras bil kører ud af P-huset", detail: "CX 61 347.", category: "Overvågning", kind: "verified", people: ["sara"], sources: ["e-phus-log"] },
  { id: "t22", at: "2026-12-05T01:02", title: "En mand stiger ind i en lille bil ved P-huset", detail: "Mørk, lang frakke, telefon i hånden. Bilen kører mod vest.", category: "Overvågning", kind: "verified", people: ["jesper"], sources: ["e-cctv-pickup"] },
  { id: "t23", at: "2026-12-05T01:09", title: "Saras telefon skifter til masten ved Vasen", detail: "RAN-V fra 01.09 til 01.31.", category: "Teknik", kind: "verified", people: ["sara"], sources: ["e-telco-sara"] },
  { id: "t24", at: "2026-12-05T01:10", title: "Maria kører hjemmefra", detail: "Elbilens log: Dronningborg kl. 01.09.", category: "Bevægelse", kind: "verified", people: ["maria"], sources: ["e-car-maria"] },
  { id: "t25", at: "2026-12-05T01:19", title: "Maria ringer – Jesper afviser opkaldet", detail: "Afvist efter 4 sekunder. Jespers telefon er på RAN-V.", category: "Kommunikation", kind: "verified", people: ["maria", "jesper"], sources: ["e-telco-jesper"] },
  { id: "t26", at: "2026-12-05T01:23", title: "Maria ringer igen – ingen svarer", detail: "Telefonen ringer ud på RAN-V.", category: "Kommunikation", kind: "verified", people: ["maria", "jesper"], sources: ["e-telco-jesper"] },
  { id: "t27", at: "2026-12-05T01:24", title: "Kenneth køber en øl på Sluppen", detail: "Kortbetaling.", category: "Bevægelse", kind: "verified", people: ["kenneth"], sources: ["e-bartender"] },
  { id: "t28", at: "2026-12-05T01:30", title: "Sara: »Satte ham af ved broen ved Tørvebryggen«", detail: "Hun siger, at Jesper ville gå hjem langs havnen.", category: "Bevægelse", kind: "claim", people: ["sara", "jesper"], sources: [], requires: ["sara_pickup"] },
  { id: "t29", at: "2026-12-05T01:41", title: "Saras telefon på masten i Kristrup", detail: "RAN-K resten af natten.", category: "Teknik", kind: "verified", people: ["sara"], sources: ["e-telco-sara"] },
  { id: "t30", at: "2026-12-05T01:42", title: "Maria er hjemme igen", detail: "Elbilens log: kørsel afsluttet 01:41.", category: "Bevægelse", kind: "verified", people: ["maria"], sources: ["e-car-maria"] },
  { id: "t31", at: "2026-12-05T01:47", title: "Sms fra Jespers telefon: »Sover hos Nikolaj«", detail: "Sendt via RAN-K (Kristrup). Skrevet med store bogstaver og punktum.", category: "Kommunikation", kind: "verified", people: ["jesper", "maria"], sources: ["e-telco-jesper", "e-sms-maria"] },
  { id: "t32", at: "2026-12-05T01:49", title: "Jespers telefon slukkes", detail: "Sidste registrering på RAN-K.", category: "Teknik", kind: "verified", people: ["jesper"], sources: ["e-telco-jesper"] },
  { id: "t33", at: "2026-12-05T02:10", title: "Kenneth går fra Sluppen ved lukketid", detail: "Ifølge bartenderen.", category: "Bevægelse", kind: "verified", people: ["kenneth"], sources: ["e-bartender"] },
  { id: "t34", at: "2026-12-05T07:55", title: "Jesper findes i havnen ved Bådevænget", detail: "Havnearbejder ringer 1-1-2 kl. 07.58.", category: "Fund", kind: "verified", people: ["jesper"], sources: ["d-patrol", "e-findspot"] },
];
