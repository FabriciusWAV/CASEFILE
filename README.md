# CASEFILE — pre-alpha

Et browserbaseret efterforskningsspil. Du er efterforsker i Nordsjællands Politi og skal opklare
**SAG 001 — Den sidste nat**: rederidirektør Henrik Vedel er fundet død i sin villa i Hellerup.

## Kom i gang

```bash
npm install
npm run dev        # http://localhost:3000
```

Produktion: `npm run build && npm start`.

### GitHub Pages

Workflowet `.github/workflows/pages.yml` bygger en statisk udgave (`GITHUB_PAGES=true`, output i `out/`)
og udgiver den ved hvert push. Kræver én gang: *Settings → Pages → Source: GitHub Actions*.
Lokalt: `GITHUB_PAGES=true NEXT_BASE_PATH=/CASEFILE npm run build`.

Øvrige scripts:

| Script | Formål |
| --- | --- |
| `npm run lint` | TypeScript-typecheck |
| `npm run validate:case` | Kontrollerer sagsdata: alle referencer findes, og alle spor og spørgsmål kan nås af en spiller |

## Funktioner

- **Dashboard** – aktive/afsluttede sager, spilletid, status, seneste aktiviteter, sagskort.
- **Sagsmappe** med 11 sektioner: Sagsoverblik, Gerningssted (klikbar plantegning), Offer, Mistænkte
  (profiler + sammenligning), Beviser, Dokumenter, Afhøringer, Tidslinje, Efterforskningskort,
  Efterforskningstavle, Slutrapport.
- **Efterforskningskort** – rigtigt kort (MapLibre GL + OpenStreetMap) over sagens testområde:
  sagens fiktive steder som farvekodede markører, søgning efter virkelige adresser og steder (Nominatim),
  kategorisøgning i kortudsnittet (Overpass), ruter i bil/til fods (OSRM), alibi-sammenligning med
  tidsfilter, egne markeringer og kortnåle, "Til tavle" for ethvert sted.
- **Multiplayer** – delte rum med rumkode/invitationslink: markeringer, noter, alibi-vurderinger,
  efterforskningstavlen og fund synkroniseres live (Supabase Realtime), og man ser hinandens valgte steder.
  - **Holdchat** (knappen "Hold" i topbjælken) med ulæst-tæller; koder som E-20 bliver til links.
  - **Kommentarer** på sagens steder, egne markeringer og kort på tavlen.
  - **Roller**: den, der opretter rummet, er leder og kan give rollen videre. Er lederen væk, kan en anden tage over.
  - **Fælles slutrapport**: alle stemmer, lederen kan udfylde med holdets flertal og indsender én rapport,
    som lukker sagen for hele holdet.
- **Bevissystem** – 28 beviser og 9 dokumenter i original form (rapporter, mails, sms, kvitteringer, logs,
  pulsgraf, fotos). Markér som relevant, skriv noter. Nyt materiale låses op gennem efterforskningen.
- **Afhøringer** – forgrenede spørgsmål (45 i alt). Svar åbner nye spørgsmål, konfrontationer og beviser.
- **Tidslinje** – bygges op efterhånden; verificerede hændelser vs. påstande; bevægelsesspor pr. person.
- **Efterforskningstavle** – træk/slip, snor mellem kort, navngivne forbindelser, noter, teorier, zoom/panorering.
- **Slutrapport** – gerningsperson, motiv, fremgangsmåde, afgørende bevis og understøttende beviser.
  Evalueres mod den fastlagte sandhed med score, oversete spor og fuld rekonstruktion.
- **Hints** – trinvise hints, der følger sagens spor (`data/cases/<sag>/hints.ts`). Et puf er gratis,
  et konkret hint koster 2 point (højst 10). Hints er personlige og deles ikke med holdet.
- **Introduktion** – en kort guide i seks trin første gang, en sag åbnes ("Sådan spiller du" i menuen).
- **Stemningslyd** – regn og rumtone, syntetiseret med Web Audio. Slået fra som standard.
- **Gem** – al fremdrift gemmes automatisk i `localStorage`.
- **Konti** (`/konto`) – log ind med e-mail og adgangskode (Supabase Auth). Fremdriften synkroniseres med
  skyen (`case_progress`, nyeste ændring vinder pr. sag), så man kan skifte enhed. Indsendte rapporter
  gemmes i `case_results` og vises i en oversigt over afsluttede sager. Man kan stadig spille uden konto;
  ved login lægges browserens fremdrift ind på kontoen, ved logud fjernes den fra browseren.
  Kræver i Supabase: Authentication → URL Configuration → Site URL/Redirect URL = sidens `/konto/`, og
  enten "Confirm email" slået fra eller egen SMTP (standard-SMTP sender kun til projektets medlemmer).

## Arkitektur

```
src/
  types/            Indholds- og fremdriftstyper (case.ts, progress.ts)
  data/cases/       Sagsdata – al historie ligger her, ikke i UI
    case-001/       meta, suspects, items, interrogations, timeline, solution
  lib/game/         conditions (unlock-regler), progression, scoring, store (React-kontekst/reducer)
  lib/persistence/  GameRepository-interface + LocalStorageRepository
  lib/geo/          kortkonfiguration (udbydere) + klienter til Nominatim, Overpass og OSRM
  lib/collab/       delte rum: RoomProvider, Supabase- og lokal transport, delt tavle
  components/       ui, visuals (SVG-fotos og portrætter), doc (dokumentrenderer), case, board, map, collab
supabase/migrations/ databaseskema for delte rum
  app/              Next.js App Router-sider
```

- **Unlock-model:** spillet holder et sæt flag (`viewed:<id>`, `asked:<id>` og egne flag fra afhøringssvar).
  Indhold angiver `requires`/`requiresAny`. Se `src/lib/game/conditions.ts`.
- **Løsningen** (`solution.ts`) indlæses først via dynamisk import, når rapporten er indsendt.
- **Supabase (projekt "CASEFILE"):** delte rum gemmes i `room_records` (én række pr. markør, tavlekort,
  vurdering …, sidste skrivning vinder). Tabellen er lukket for API-roller; al adgang går gennem
  `get_room_records`/`upsert_room_record`, så rum ikke kan listes – kendskab til rumkoden giver adgang.
  Ændringer udsendes via Realtime Broadcast, og Presence viser, hvem der er online. Uden
  `NEXT_PUBLIC_SUPABASE_*` synkroniserer rum kun mellem faner i samme browser.
  Spillerens egen fremdrift ligger stadig i `localStorage` (`GameRepository`, se `docs/supabase-schema.sql`).

## Kort: udbydere og datakilder

Alt kan konfigureres med `NEXT_PUBLIC_*`-variabler (se `.env.example`); der bruges ikke Google Maps.

| Funktion | Standard | Variabel |
| --- | --- | --- |
| Kortfliser/stil | OpenFreeMap (OSM-vektorfliser, ingen nøgle) | `NEXT_PUBLIC_MAP_STYLE_URL`, eller `NEXT_PUBLIC_MAPTILER_KEY` for MapTiler (inkl. satellit) |
| Adressesøgning | Nominatim | `NEXT_PUBLIC_GEOCODER_URL` |
| Interessepunkter | Overpass API | `NEXT_PUBLIC_OVERPASS_URL` |
| Ruter | OSRM på routing.openstreetmap.de (bil/gang) | `NEXT_PUBLIC_ROUTING_DRIVING_URL`, `NEXT_PUBLIC_ROUTING_WALKING_URL` |

Brugsregler overholdes i klienten: Nominatim kaldes højst én gang i sekundet og kun ved aktiv søgning
(ingen autocomplete), svar caches, Overpass-søgninger kræver indzoomet kortudsnit, og OSM-kreditering
vises på kortet. Ved større trafik bør egne instanser eller en betalt udbyder (fx MapTiler) bruges.

**Virkelighed og fiktion holdes adskilt.** Sagens steder er defineret i `geo.ts` med fiktive navne og
adresser, placeret omtrentligt i et afgrænset testområde; de udpeger ingen virkelig bygning, beboer eller
virksomhed. Virkelige steder fra søgning mærkes "Virkeligt sted · OpenStreetMap" med en tydelig
erklæring om, at de ikke har forbindelse til sagen. Ruteberegninger vises som nutidige estimater og
holdes adskilt fra sagens dokumenterede forhold (ANPR-tider, vejr osv.).

## Billeder (Higgsfield)

Portrætter og sagsfotos i `public/media/` er AI-genererede med Higgsfield (GPT Image 2.6) og viser **opdigtede personer og steder**. `src/lib/media-manifest.json` lister hvilke billeder der findes; `Portrait` og `Scene` viser fotoet og falder tilbage til de tegnede SVG-illustrationer, hvis et billede mangler.

Regler for nye billeder:
- Ingen ligheder med virkelige, navngivne personer – kun opdigtede ansigter.
- Virkelige steder kun som generiske kulisser uden rigtige skilte og logoer.
- Billedet skal matche sagens spor (fx glasskår udenfor terrassedøren, våde skuldre på gallafotoet kl. 23:21).
- Gem som webp (portrætter 640 px, scener 1344 px, kortsteder 1024 px brede) i `public/media/portraits/<id>.webp`, `public/media/scenes/<id>.webp` eller `public/media/locations/<loc-id>.webp`, og tilføj id'et i manifestet.

## Ny sag

Opret `src/data/cases/case-00X/` med samme struktur, registrér den i `src/data/cases/index.ts`, og kør
`npm run validate:case`. Sagens geografi defineres i `geo.ts`: land, by, testområde (afgrænsning og
omrids), gerningsstedets koordinater, sagens steder (fiktive adresser på virkelige koordinater),
alibi-påstande og -observationer samt dokumenterede rejseforhold. Valideringen tjekker referencer,
at alle steder ligger i testområdet, og at alt kan låses op.

---

Alle personer, virksomheder og hændelser er fiktive.
