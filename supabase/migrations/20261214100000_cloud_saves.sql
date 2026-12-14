-- CASEFILE — accounts: progress saved in the cloud and a history of closed cases.
-- Every row belongs to one signed-in user (Supabase Auth) and is only visible to that user.

-- One row per (user, case). progress = CaseProgress JSON, or null when the player restarted the case.
-- updated_at is the client's change time in ms; a write only wins when it is newer (last-writer-wins),
-- so two devices never overwrite each other's later progress.
create table public.case_progress (
  user_id    uuid    not null default auth.uid() references auth.users (id) on delete cascade,
  case_id    text    not null,
  progress   jsonb,
  updated_at bigint  not null,
  saved_at   timestamptz not null default now(),
  primary key (user_id, case_id),
  constraint case_id_format check (case_id ~ '^[a-z0-9-]{3,40}$'),
  constraint progress_size check (progress is null or octet_length(progress::text) <= 800000)
);

-- One row per submitted report. Kept when the case is restarted.
create table public.case_results (
  user_id      uuid    not null default auth.uid() references auth.users (id) on delete cascade,
  case_id      text    not null,
  submitted_at timestamptz not null,
  total        integer not null check (total between 0 and 100),
  solved       boolean not null,
  rank         text    not null check (char_length(rank) <= 60),
  play_seconds integer not null default 0 check (play_seconds >= 0),
  hints_used   integer not null default 0 check (hints_used >= 0),
  team         boolean not null default false,
  created_at   timestamptz not null default now(),
  primary key (user_id, case_id, submitted_at),
  constraint result_case_id_format check (case_id ~ '^[a-z0-9-]{3,40}$')
);

alter table public.case_progress enable row level security;
alter table public.case_results enable row level security;

create policy "own progress: read" on public.case_progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "own results: read" on public.case_results for select to authenticated using ((select auth.uid()) = user_id);
create policy "own results: add" on public.case_results for insert to authenticated with check ((select auth.uid()) = user_id);

revoke all on public.case_progress from anon;
revoke all on public.case_results from anon;
grant select on public.case_progress to authenticated;
grant select, insert on public.case_results to authenticated;

-- Writes to case_progress go through this function so the newer-wins rule is enforced in the database.
create or replace function public.save_case_progress(p_case_id text, p_progress jsonb, p_updated_at bigint)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  n int;
begin
  if uid is null then
    raise exception 'not signed in';
  end if;
  insert into public.case_progress as c (user_id, case_id, progress, updated_at)
  values (uid, p_case_id, p_progress, p_updated_at)
  on conflict (user_id, case_id) do update
    set progress = excluded.progress, updated_at = excluded.updated_at, saved_at = now()
    where excluded.updated_at > c.updated_at;
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

revoke all on function public.save_case_progress(text, jsonb, bigint) from public, anon;
grant execute on function public.save_case_progress(text, jsonb, bigint) to authenticated;

-- Run the save function with the caller's rights; row-level security restricts it to the caller's rows.
create policy "own progress: add" on public.case_progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own progress: change" on public.case_progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
grant insert, update on public.case_progress to authenticated;
alter function public.save_case_progress(text, jsonb, bigint) security invoker;
