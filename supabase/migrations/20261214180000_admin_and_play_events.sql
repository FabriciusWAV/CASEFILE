-- Admin dashboard (/admin) and anonymous play statistics for the alpha.

-- Who may open the admin dashboard. Rows are added by hand in the SQL editor:
--   insert into public.admins (user_id) select id from auth.users where email = '…';
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

-- True when the signed-in user is an admin. Used by the dashboard and by the read policies below.
create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Anonymous play statistics. session_id is a random id kept in the player's browser – not the account.
create table if not exists public.play_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id uuid not null,
  case_id text not null check (case_id ~ '^[a-z0-9-]{3,40}$'),
  kind text not null check (kind in ('start', 'stage', 'hint', 'submit', 'difficulty')),
  stage text check (char_length(stage) <= 60),
  stage_index smallint,
  hint_level smallint check (hint_level between 1 and 2),
  score smallint check (score between 0 and 100),
  solved boolean,
  play_seconds integer check (play_seconds >= 0),
  hints_used smallint check (hints_used >= 0),
  rating smallint check (rating between 1 and 5),
  team boolean,
  app_version text check (char_length(app_version) <= 40)
);
alter table public.play_events enable row level security;

drop policy if exists play_events_insert on public.play_events;
create policy play_events_insert on public.play_events for insert to anon, authenticated with check (true);
revoke all on public.play_events from anon, authenticated;
grant insert (session_id, case_id, kind, stage, stage_index, hint_level, score, solved, play_seconds, hints_used, rating, team, app_version)
  on public.play_events to anon, authenticated;
create index if not exists play_events_case_idx on public.play_events (case_id, created_at desc);

-- Admins can read everything the dashboard shows. Nobody else can read these tables.
drop policy if exists play_events_admin_read on public.play_events;
create policy play_events_admin_read on public.play_events for select to authenticated using ((select public.is_admin()));
grant select on public.play_events to authenticated;

drop policy if exists feedback_admin_read on public.feedback;
create policy feedback_admin_read on public.feedback for select to authenticated using ((select public.is_admin()));
grant select on public.feedback to authenticated;

drop policy if exists client_errors_admin_read on public.client_errors;
create policy client_errors_admin_read on public.client_errors for select to authenticated using ((select public.is_admin()));
grant select on public.client_errors to authenticated;

drop policy if exists case_results_admin_read on public.case_results;
create policy case_results_admin_read on public.case_results for select to authenticated using ((select public.is_admin()));
