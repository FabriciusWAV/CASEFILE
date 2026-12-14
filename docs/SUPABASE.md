# Supabase – indstillinger før lukket alpha

Dette er de indstillinger, der skal sættes i Supabase-dashboardet (projektet **CASEFILE**).
De kan ikke sættes fra koden. Det tager ca. 15 minutter.

Åbn https://supabase.com/dashboard → projektet CASEFILE.

## 1. Bekræftelse af e-mail (vigtigst)

**Authentication → Sign In / Providers → Email**

- **Confirm email:** slå til. Så kan ingen oprette en konto med en andens e-mail.
- **Minimum password length:** 8 (spillet kræver allerede 8 tegn).
- **Leaked password protection** (afvis adgangskoder, der er lækket på nettet): slå til, hvis din plan tilbyder det.

## 2. Hvor links i mails peger hen

**Authentication → URL Configuration**

- **Site URL:** `https://fabriciuswav.github.io/CASEFILE/`
- **Redirect URLs:** tilføj `https://fabriciuswav.github.io/CASEFILE/konto/`
  (og senere dit eget domæne, fx `https://casefile.dk/konto/`).

Uden det virker linkene i bekræftelses- og nulstillingsmails ikke.

## 3. Grænser for forsøg

**Authentication → Rate Limits**

Standardværdierne er fine til en alpha. Tjek dog, at
**Rate limit for sending emails** ikke er sat lavere end ca. 30 pr. time,
ellers kan testere, der opretter konto samtidig, blive afvist.

## 4. Eget mailsystem (anbefalet)

Supabases indbyggede mail sender kun nogle få mails i timen og ender tit i spam.

1. Opret en gratis konto hos en mailtjeneste, fx **Resend** eller **Brevo**.
2. Hent SMTP-oplysningerne (vært, port, brugernavn, adgangskode) fra tjenesten.
3. **Authentication → Emails → SMTP Settings:** slå *Enable custom SMTP* til og indsæt oplysningerne.
   Afsender: fx `CASEFILE <noreply@dit-domæne>` (kræver eget domæne) eller tjenestens testafsender.

## 5. Mails på dansk

**Authentication → Emails → Templates**

Ret emnelinje og tekst for *Confirm signup* og *Reset password*, fx:

- Emne: `Bekræft din CASEFILE-konto`
- Tekst: `Klik på linket for at bekræfte din konto: {{ .ConfirmationURL }}`

## 6. Læs feedback og fejl

**Table Editor**

- `feedback` – det, testerne skriver med »Giv feedback«.
- `client_errors` – fejl, der er sket i testernes browsere (sendes automatisk).

- `play_events` – anonym spilstatistik (start, trin i sagen, hints, aflevering, »Hvor svær var sagen?«).

Tabellerne kan kun skrives til fra spillet – almindelige spillere kan ikke læse dem.

**Nemmere: /admin**

Log ind på spillet med en admin-konto og åbn `/admin/` (eller linket »Alpha-dashboard« på kontosiden).
Admin-konti står i tabellen `admins`. Tilføj en ny admin i SQL Editor:

```sql
insert into public.admins (user_id)
select id from auth.users where email = 'navn@eksempel.dk';
```

Fjern en admin igen med `delete from public.admins where user_id = '…';`.

## Allerede gjort fra koden

- Alle tabeller har adgangsregler (RLS).
- Fejllogning (`client_errors`) og anonym spilstatistik (`play_events`) er oprettet.
- Admin-adgang (`admins` + funktionen `is_admin()`) – kun admins kan læse feedback, fejl og statistik.
- Konti kræver afkrydsning for 15+ og accept af vilkår.

Supabases sikkerhedstjek viser to slags advarsler, som er tilsigtede:
holdrum-funktionerne kan kaldes uden login (holdspil virker med en rumkode), og
`delete_my_account` kan kaldes af indloggede (så man selv kan slette sin konto).
