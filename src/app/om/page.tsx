"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageSquareText } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Button, Panel, PanelHeader } from "@/components/ui/primitives";
import { FeedbackDialog } from "@/components/ui/FeedbackDialog";
import { APP_VERSION } from "@/lib/cloud/feedback";

const SECTIONS = [
  { id: "spillet", title: "Om spillet" },
  { id: "kilder", title: "Kort, data og kildeangivelser" },
  { id: "billeder", title: "Billeder" },
  { id: "privatliv", title: "Privatliv" },
  { id: "vilkaar", title: "Vilkår for alphaen" },
];

function A({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-signal-300 underline underline-offset-2 hover:text-signal-200">
      {children}
    </a>
  );
}

export default function AboutPage() {
  const [feedback, setFeedback] = useState(false);
  return (
    <div className="min-h-screen">
      <header className="border-b border-ink-800 bg-ink-900/60">
        <div className="mx-auto flex max-w-[900px] items-center justify-between px-4 py-4 md:px-8">
          <Link href="/" aria-label="CASEFILE – til oversigten" className="focus-ring rounded">
            <Logo />
          </Link>
          <Link href="/" className="focus-ring flex min-h-10 items-center gap-1.5 rounded px-2 text-xs text-ink-300 hover:text-ink-100">
            <ArrowLeft size={14} /> Til oversigten
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[900px] px-4 py-8 md:px-8">
        <div className="mb-6">
          <div className="mb-1.5 text-[11px] font-semibold tracking-[0.22em] text-signal-400 uppercase">Version {APP_VERSION}</div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink-50">Om CASEFILE</h1>
          <nav aria-label="Indhold" className="mt-4 flex flex-wrap gap-2 text-sm">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="focus-ring inline-flex min-h-10 items-center rounded-[4px] border border-ink-700 px-3 text-ink-300 hover:border-ink-500 hover:text-ink-100">
                {s.title}
              </a>
            ))}
          </nav>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-ink-200 [&_h3]:mb-1 [&_h3]:font-semibold [&_h3]:text-ink-50 [&_li]:ml-4 [&_li]:list-disc [&_p+p]:mt-3">
          <Panel id="spillet">
            <PanelHeader title="Om spillet" />
            <div className="p-5">
              <p>
                CASEFILE er et efterforskningsspil i browseren. Du gennemgår sagsmateriale, afhører mistænkte, sammenligner alibier på et rigtigt kort
                og afleverer en rapport, som bliver vurderet mod sagens fastlagte sandhed. Man kan spille alene eller som hold.
              </p>
              <p>
                <strong className="text-ink-50">Alle personer, virksomheder, sager og hændelser er opdigtede.</strong> Sagerne foregår i virkelige byer,
                men sagens steder har fiktive navne og adresser og er placeret omtrentligt. De peger ikke på nogen virkelig bygning, beboer eller
                virksomhed. Politikredse og myndigheder optræder kun som ramme for fortællingen.
              </p>
              <p>
                Spillet er i lukket alpha. Der kan være fejl, og sager og funktioner kan ændre sig.
              </p>
              <div className="mt-4">
                <Button onClick={() => setFeedback(true)} data-testid="about-feedback">
                  <MessageSquareText size={14} /> Giv feedback
                </Button>
              </div>
            </div>
          </Panel>

          <Panel id="kilder">
            <PanelHeader title="Kort, data og kildeangivelser" />
            <div className="space-y-3 p-5">
              <ul className="space-y-1.5">
                <li>
                  Kortdata © <A href="https://www.openstreetmap.org/copyright">OpenStreetMap-bidragydere</A>, tilgængelige under Open Database License (ODbL).
                </li>
                <li>
                  Kortfliser fra <A href="https://openfreemap.org">OpenFreeMap</A>, vist med <A href="https://maplibre.org">MapLibre GL JS</A> (BSD-3).
                </li>
                <li>
                  Adressesøgning med <A href="https://nominatim.org">Nominatim</A> og stedsøgning med <A href="https://overpass-api.de">Overpass API</A>, begge
                  baseret på OpenStreetMap.
                </li>
                <li>
                  Ruteberegning med <A href="https://project-osrm.org">OSRM</A> via FOSSGIS&apos; offentlige server (
                  <A href="https://routing.openstreetmap.de">routing.openstreetmap.de</A>).
                </li>
                <li>
                  Skrifttyperne Inter og JetBrains Mono (SIL Open Font License) og ikoner fra <A href="https://lucide.dev">Lucide</A> (ISC).
                </li>
                <li>Bygget med Next.js og React (MIT). Konti, gemte sager og holdspil kører på Supabase.</li>
              </ul>
              <p className="text-ink-400">
                Ruter og rejsetider fra kortet er nutidige estimater. Sagens egne tider (overvågning, mastdata osv.) står i sagsmaterialet og er dem, der
                gælder i sagen.
              </p>
            </div>
          </Panel>

          <Panel id="billeder">
            <PanelHeader title="Billeder" />
            <div className="p-5">
              <p>
                Portrætter, sagsfotos og stedfotos er genereret med kunstig intelligens (Higgsfield, GPT Image) og viser opdigtede personer og steder.
                Ligheder med virkelige personer er utilsigtede. Virkelige steder optræder kun som generiske kulisser uden rigtige skilte eller logoer.
              </p>
            </div>
          </Panel>

          <Panel id="privatliv">
            <PanelHeader title="Privatliv" />
            <div className="space-y-3 p-5">
              <h3>Uden konto</h3>
              <p>
                Din fremdrift, dine noter og indstillinger gemmes kun i din egen browser (localStorage). Dine noter, svar og tavlen sendes ingen steder hen –
                kun den anonyme spilstatistik nedenfor. Du kan slette det ved at rydde webstedsdata for siden i browseren.
              </p>
              <h3>Med konto</h3>
              <p>
                Når du opretter en konto, gemmes din e-mail, dit efterforskernavn, din fremdrift i sagerne og dine indsendte rapporter hos Supabase, så du kan
                fortsætte på en anden enhed. Du kan slette kontoen og alt, der er gemt på den, under <Link href="/konto/" className="text-signal-300 underline underline-offset-2">Konto</Link>.
              </p>
              <h3>Holdspil</h3>
              <p>
                I et delt rum gemmes det, holdet laver – chat, noter, markeringer, kommentarer, stemmer og tavlen – sammen med det navn, du spiller under. Alle,
                der kender rumkoden, kan se det. Skriv derfor ikke personlige oplysninger i chatten.
              </p>
              <h3>Kortsøgning</h3>
              <p>
                Når du søger efter en adresse eller beregner en rute på kortet, sendes søgeteksten eller koordinaterne til Nominatim, Overpass eller OSRM.
                Kortfliserne hentes fra OpenFreeMap. Tjenesterne ser din IP-adresse, som ved ethvert besøg på et websted.
              </p>
              <h3>Feedback</h3>
              <p>
                Feedback gemmes med beskeden, den side du var på, sagen, din browsertype og – hvis du er logget ind – din konto. E-mail gemmes kun, hvis du selv
                skriver den.
              </p>
              <h3>Fejllogning</h3>
              <p>
                Hvis der opstår en fejl i spillet, sendes fejlbeskeden automatisk til os sammen med siden, du var på, og din browsertype – ikke din konto
                eller dine data fra spillet. Det bruger vi kun til at rette fejl.
              </p>
              <h3>Anonym spilstatistik</h3>
              <p>
                For at se, hvor spillerne går i stå, og om sagerne er for nemme eller for svære, sender spillet anonyme målinger: at en sag er startet,
                hvilket trin i sagen du er nået til, når du åbner et hint, din score og spilletid, når du afleverer, og dit svar på “Hvor svær var sagen?”.
                Målingerne knyttes til et tilfældigt id, der kun ligger i din browser – ikke til din konto, dit navn eller din IP-adresse, og dine noter
                og svar i rapporten sendes ikke med. Ryd webstedsdata for siden, så får du et nyt id.
              </p>
              <p className="text-ink-400">Spillet bruger ingen reklamer, ingen sporing på tværs af websteder og ingen cookies.</p>
              <h3>Kontakt</h3>
              <p>
                Spørgsmål om dine data, ønske om indsigt eller sletning, eller andet om spillet:{" "}
                <a href="mailto:magnusfabricius2004@gmail.com" className="text-signal-300 underline underline-offset-2">
                  magnusfabricius2004@gmail.com
                </a>
                .
              </p>
            </div>
          </Panel>

          <Panel id="vilkaar">
            <PanelHeader title="Vilkår for alphaen" />
            <div className="p-5">
              <ul className="space-y-1.5">
                <li>Spillet er gratis og stilles til rådighed, som det er, uden garanti for, at det altid virker, eller at gemte data bevares.</li>
                <li>Sager, point og funktioner kan ændres under alphaen. Gemt fremdrift kan i sjældne tilfælde blive nulstillet.</li>
                <li>Opfør dig ordentligt i holdchat og kommentarer. Del ikke andres personlige oplysninger.</li>
                <li>Afslør gerne ikke løsningerne offentligt – det ødelægger sagen for andre.</li>
                <li>Indholdet er fiktion og kan indeholde beskrivelser af vold og død. Spillet er for personer på 15 år og derover, og du skal være mindst 15 år for at oprette en konto.</li>
              </ul>
            </div>
          </Panel>
        </div>
      </main>
      {feedback && <FeedbackDialog onClose={() => setFeedback(false)} />}
    </div>
  );
}
