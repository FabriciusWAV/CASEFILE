# CASEFILE — beta

Et browserbaseret efterforskningsspil, hvor du er efterforsker i dansk politi. Sager:

- **ØVELSE — Bageriets kasse** (Odense, Fyns Politi): valgfri øvelsessag på 10–20 minutter. Weekendens kontanter er væk
  fra et bageri. En guide i hjørnet viser næste trin, hints er gratis, og sagen tæller ikke med i statistikken.
- **SAG 001 — Den sidste nat** (Hellerup, Nordsjællands Politi): rederidirektør Henrik Vedel er fundet død i sin villa.
- **SAG 002 — Strømmen** (Randers, Østjyllands Politi): vognmand Jesper Kragh er fundet druknet i havnen
  efter firmaets julefrokost. Politiet tror, det var en ulykke.

Sagerne er bygget forskelligt: hvad politiet først tror, hvordan gerningspersonen skjuler sig, motiv,
afgørende bevis og slutrapportens spørgsmål skifter fra sag til sag (se *Ny sag* nedenfor).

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
| `npm run case:report -- case-002` | Sagsrapport: oplåsningslag, nøglebeviser og deres dybde, materiale uden for løsningen, sagsprofil |
| `npm run case:new -- 003 "Titel" "By"` | Opretter et skelet til en ny sag og registrerer den |
| `npm run media:variants` | Laver de små billedvarianter (`<id>-sm.webp`) til alle billeder i manifestet |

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
    som lukker sagen for hele holdet. Rapporten kan først indsendes, når alle online har stemt.
- **Bevissystem** – i sag 001 28 beviser og 9 dokumenter, i sag 002 23 beviser og 8 dokumenter, i original form (rapporter, mails, sms, kvitteringer, logs,
  pulsgraf, fotos). Markér som relevant, skriv noter. Nyt materiale låses op gennem efterforskningen.
- **Afhøringer** – forgrenede spørgsmål (45 i sag 001, 37 i sag 002). Svar åbner nye spørgsmål, konfrontationer og beviser.
- **Tidslinje** – bygges op efterhånden; verificerede hændelser vs. påstande; bevægelsesspor pr. person.
- **Efterforskningstavle** – træk/slip, snor mellem kort, navngivne forbindelser, noter, teorier, zoom/panorering.
- **Slutrapport** – gerningsperson, motiv, fremgangsmåde, afgørende bevis og understøttende beviser.
  En sag kan have egne ekstra spørgsmål (sag 002: hvor, hvornår og om nogen hjalp).
  Evalueres mod den fastlagte sandhed med score, oversete spor og fuld rekonstruktion.
- **Hints** – trinvise hints, der følger sagens spor (`data/cases/<sag>/hints.ts`). Et puf er gratis,
  et konkret hint koster 2 point (højst 10). Hints er personlige og deles ikke med holdet.
- **Introduktion** – en kort guide i seks trin første gang, en sag åbnes ("Sådan spiller du" i menuen).
  Øvelsessagen (`meta.tutorial`) har i stedet en trin-for-trin-guide (`TutorialCoach`), der krydser af af sig selv.
- **Stemningslyd** – regn og rumtone, syntetiseret med Web Audio. Slået fra som standard.
- **Gem** – al fremdrift gemmes automatisk i `localStorage`.
- **Om, kilder, privatliv og vilkår** (`/om`) – kildeangivelser for kort og data, AI-billeder, hvad der gemmes hvor,
  og vilkår for betaen. Linket ligger i sidefoden.
- **Feedback** – "Giv feedback" i sagsmenuen og sidefoden. Gemmes i Supabase-tabellen `feedback`
  (spillere kan kun indsende, ikke læse). Læs den i Supabase: *Table editor → feedback*.
- **Konti** (`/konto`) – log ind med e-mail og adgangskode (Supabase Auth). Fremdriften synkroniseres med
  skyen (`case_progress`, nyeste ændring vinder pr. sag), så man kan skifte enhed. Indsendte rapporter
  gemmes i `case_results` og vises i en oversigt over afsluttede sager. Man kan stadig spille uden konto;
  ved login lægges browserens fremdrift ind på kontoen, ved logud fjernes den fra browseren.
  "Slet konto og data" på kontosiden sletter kontoen med al gemt fremdrift og alle resultater.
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
- **Samme person skal kunne genkendes på tværs af billeder.** Lav portrættet først, og generér derefter
  alle billeder, hvor personen optræder (overvågning, festfotos, gruppebilleder), med portrættet som
  referencebillede (`medias` med rollen `image_references`), samme ansigt, frisure, skæg og tøjstil. Udtrykket må gerne skifte (vred, glad, træt) – personen skal bare ligne sig selv.
  Tjek resultatet side om side med portrættet, før det tages i brug.
- Billedet skal matche sagens spor (fx glasskår udenfor terrassedøren, våde skuldre på gallafotoet kl. 23:21).
- Gem som webp (portrætter 640 px, scener 1344 px, kortsteder 1024 px brede) i `public/media/portraits/<id>.webp`, `public/media/scenes/<id>.webp` eller `public/media/locations/<loc-id>.webp`, tilføj id'et i manifestet, og kør `npm run media:variants`, som laver de mindre varianter, browseren henter på små skærme.

## Ny sag

```bash
npm run case:new -- 003 "Titel" "By"     # skelet i src/data/cases/case-003/ med TODO'er
npm run validate:case                    # referencer, oplåsning, løsning og variation
npm run case:report -- case-003          # oplåsningslag og nøglebeviser
```

En sag består af `meta.ts` (titel, politikreds, journalnummer, sagsoverblik, gerningssted med plantegning
og sagsprofil), `items.ts`, `suspects.ts`, `interrogations.ts`, `timeline.ts`, `geo.ts`, `hints.ts` og
`solution.ts`. Sagens geografi i `geo.ts`: land, by, testområde (afgrænsning og omrids), gerningsstedets
koordinater, sagens steder (fiktive adresser på virkelige koordinater), alibi-påstande og -observationer
samt dokumenterede rejseforhold. Stednavne (`loc-…`) og scene-id'er skal være unikke på tværs af sager.

**Valideringen tjekker**, at alle referencer findes, at steder ligger i testområdet, at alt kan låses op,
at de afgørende beviser er nøglebeviser og kan nås, at hver uskyldig mistænkt har en forklaring i
løsningen, og at rapportens ekstra spørgsmål har et gyldigt svar.

**Variation.** Ingen to sager må ligne hinanden så meget, at den, der har spillet to-tre stykker, kan gætte
mønsteret. Hver sag har en `profile` i `meta.ts`:

| Træk | Sag 001 | Sag 002 |
| --- | --- | --- |
| Hvad politiet først tror | indbrud | ulykke (drukning) |
| Gerningspersonens bedrag | iscenesat indbrud | falsk livstegn fra offerets telefon |
| Relation til offeret | forretningspartner | hemmelig partner og kollega |
| Motivtype | skjule økonomisk svindel | afvisning |
| Type afgørende bevis | alarmlog | mastdata og gerningssted opstrøms |
| Den mest oplagte mistænkte | uskyldig, lyver om faderskab | uskyldig, taler sandt |
| Miljø | villa, Hellerup | å og havn, Randers |

`validate:case` sammenligner profilerne og afledte træk (gerningspersonens rolle, kategorier af
afgørende beviser, rapportens spørgsmål, gerningspersonens plads i listen over mistænkte) for hvert par
af sager og fejler, hvis mere end 3 træk er fælles. Skift altså mindst fire af dem i forhold til hver
eksisterende sag, og varier også gerningsstedet (i et hus eller udendørs, hvor fundet sker), hvem der
lyver og om hvad, og hvor mange lag af oplåsning der skal til.

---

Alle personer, virksomheder og hændelser er fiktive.
