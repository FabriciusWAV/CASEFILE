-- CASEFILE — proposed Supabase schema (not used in pre-alpha; progress lives in localStorage).
-- A SupabaseRepository implementing src/lib/persistence/repository.ts#GameRepository
-- would read/write one row per (user, case) with the CaseProgress JSON.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.case_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  case_id text not null,
  status text not null check (status in ('not_started', 'active', 'closed')),
  play_seconds integer not null default 0,
  progress jsonb not null,           -- CaseProgress (flags, viewed, notes, board, report …)
  score integer,                     -- denormalised for leaderboards
  updated_at timestamptz not null default now(),
  primary key (user_id, case_id)
);

alter table public.profiles enable row level security;
alter table public.case_progress enable row level security;

create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own progress" on public.case_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
