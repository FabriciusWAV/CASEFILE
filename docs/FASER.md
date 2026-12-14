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
- [x] Aldersgrænse 15+: påkrævet afkrydsning ved oprettelse af konto, skrevet ind i vilkårene
- [ ] Supabase: e-mailbekræftelse til, grænse for login-forsøg, eget mailsystem (SMTP), så mails ikke ender i spam – se [SUPABASE.md](SUPABASE.md) (gøres i dashboardet)
- [x] Fejllogning: fejl i testernes browsere gemmes i `client_errors`, og en side, der går ned, viser en venlig fejlside
- [x] Gemte spil overlever opdateringer: fremdrift tilpasses sagens nuværende indhold ved indlæsning, et ulæseligt spil gemmes som backup (`npm run test:saves`)
- [ ] Afprøvning på rigtige enheder: iPhone (Safari), Android (Chrome), computer – en hel sag igennem på hver
- [x] Velkomst til testerne på forsiden: hvad de skal teste, og hvordan de giver feedback
- [x] Tekster: »beta« → »alpha«

## Fase 8 – Lukket alpha ⬜

Mål: lære, om sagerne er for lette eller svære, og hvor folk sidder fast.

- [ ] 5–15 inviterede testere (link sendes direkte, ingen invitationskoder)
- [ ] Indsamle feedback via feedback-knappen og samtaler
- [x] Anonym statistik: hvilke hints der bruges, hvor folk giver op, spilletid pr. sag
- [x] “Hvor svær var sagen?” efter slutrapporten
- [x] Admin-dashboard på /admin (kun for admin-konti): sager, hvor folk sidder fast, feedback og fejl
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
