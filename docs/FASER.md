# CASEFILE – faseplan

Status pr. 14. december 2026. ✅ = færdig, 🔜 = næste, ⬜ = senere.

## Færdige faser

| Fase | Indhold | Status |
|---|---|---|
| 0–1 | Grundspillet: sagsmappe, beviser, dokumenter, afhøringer, tidslinje, slutrapport og point. Sag 001 »Den sidste nat« med fotos og hint-system | ✅ |
| 2 | Efterforskningskort med alibier, introguide, lyd og stemning, flere bevisfotos | ✅ |
| 3 | Holdspil: delte rum, chat, kommentarer, roller, fælles afstemning og holdrapport | ✅ |
| 4 | Konti, gem i skyen, oversigt over opklarede sager | ✅ |
| 5 | Sag 002 »Strømmen« (Randers) og sagsværktøjet, der tjekker sager for fejl og for gentagelser | ✅ |
| 6 | Mobil, ydeevne og tilgængelighed. Om-side med vilkår, privatliv og kreditering. Feedback-knap | ✅ |
| 6b | Øvelsessag 000 »Bageriets kasse« med guide og gratis hints | ✅ |
| 6c | Sag 003 »Klitten«: telefoner, man kan gennemsøge, videoklip, seks mistænkte | ✅ |

## Fase 7 – Klar til lukket alpha 🔜

Mål: en lille gruppe testere kan spille uden hjælp, og vi kan se, hvad der går galt.

- [x] Kontaktmail på /om (privatliv og GDPR)
- [ ] Aldersgrænse besluttet (15+) og skrevet ind ved oprettelse af konto
- [ ] Supabase: e-mailbekræftelse til, grænse for login-forsøg, eget mailsystem (SMTP), så mails ikke ender i spam
- [ ] Fejllogning: fejl i browseren hos testerne gemmes, så vi kan se dem
- [ ] Gemte spil overlever opdateringer: versionsnummer på gemt fremdrift, så ændringer i en sag ikke ødelægger testernes spil
- [ ] Afprøvning på rigtige enheder: iPhone (Safari), Android (Chrome), computer – en hel sag igennem på hver
- [ ] Kort velkomst til testerne: hvad de skal teste, og hvordan de giver feedback
- [ ] Tekster: »beta« → »alpha« hvor det giver mening

## Fase 8 – Lukket alpha ⬜

Mål: lære, om sagerne er for lette eller svære, og hvor folk sidder fast.

- [ ] 5–15 inviterede testere (link sendes direkte, ingen invitationskoder)
- [ ] Indsamle feedback via feedback-knappen og samtaler
- [ ] Anonym statistik: hvilke hints der bruges, hvor folk giver op, spilletid pr. sag
- [ ] Rette fejl og justere sværhedsgrad, hint-tekster og point
- [ ] Afprøve holdspil med rigtige hold på 2–4 personer

## Fase 9 – Mere indhold ⬜

- [ ] Sag 004 og 005 med nye typer spor (fx overvågningsvideo, lydoptagelse, bankudtog)
- [ ] Lydklip og flere videoer, hvor det giver mening i sagen
- [ ] Bedre sagsværktøj, så nye sager kan laves hurtigere

## Fase 10 – Åben beta ⬜

- [ ] Eget domæne
- [ ] Forside til nye besøgende: hvad spillet er, og hvordan man starter
- [ ] Belastningstest af holdspil og database
- [ ] Endelige vilkår og privatlivstekst

## Fase 11 – Lancering ⬜

- [ ] Forretningsmodel (gratis sager + betalte sagspakker eller abonnement)
- [ ] Betaling
- [ ] Markedsføring
