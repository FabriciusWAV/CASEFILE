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
- **Sagsmappe** med 10 sektioner: Sagsoverblik, Gerningssted (klikbar plantegning), Offer, Mistænkte
  (profiler + sammenligning), Beviser, Dokumenter, Afhøringer, Tidslinje, Efterforskningstavle, Slutrapport.
- **Bevissystem** – 28 beviser og 9 dokumenter i original form (rapporter, mails, sms, kvitteringer, logs,
  pulsgraf, fotos). Markér som relevant, skriv noter. Nyt materiale låses op gennem efterforskningen.
- **Afhøringer** – forgrenede spørgsmål (45 i alt). Svar åbner nye spørgsmål, konfrontationer og beviser.
- **Tidslinje** – bygges op efterhånden; verificerede hændelser vs. påstande; bevægelsesspor pr. person.
- **Efterforskningstavle** – træk/slip, snor mellem kort, navngivne forbindelser, noter, teorier, zoom/panorering.
- **Slutrapport** – gerningsperson, motiv, fremgangsmåde, afgørende bevis og understøttende beviser.
  Evalueres mod den fastlagte sandhed med score, oversete spor og fuld rekonstruktion.
- **Gem** – al fremdrift gemmes automatisk i `localStorage`.

## Arkitektur

```
src/
  types/            Indholds- og fremdriftstyper (case.ts, progress.ts)
  data/cases/       Sagsdata – al historie ligger her, ikke i UI
    case-001/       meta, suspects, items, interrogations, timeline, solution
  lib/game/         conditions (unlock-regler), progression, scoring, store (React-kontekst/reducer)
  lib/persistence/  GameRepository-interface + LocalStorageRepository
  components/       ui, visuals (SVG-fotos og portrætter), doc (dokumentrenderer), case, board
  app/              Next.js App Router-sider
```

- **Unlock-model:** spillet holder et sæt flag (`viewed:<id>`, `asked:<id>` og egne flag fra afhøringssvar).
  Indhold angiver `requires`/`requiresAny`. Se `src/lib/game/conditions.ts`.
- **Løsningen** (`solution.ts`) indlæses først via dynamisk import, når rapporten er indsendt.
- **Supabase:** implementér `GameRepository` mod tabellerne i `docs/supabase-schema.sql` og udskift
  `repository` i `src/lib/persistence/localStorageRepository.ts`.

## Ny sag

Opret `src/data/cases/case-00X/` med samme struktur, registrér den i `src/data/cases/index.ts`, og kør
`npm run validate:case`.

---

Alle personer, virksomheder og hændelser er fiktive.
