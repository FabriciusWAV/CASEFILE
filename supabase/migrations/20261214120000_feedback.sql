-- Beta feedback from players. Anyone (signed in or not) may submit; nobody can read it through the API.
-- Read it in the Supabase dashboard (Table editor → feedback) or with the service role.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null default auth.uid(),
  kind text not null check (kind in ('fejl', 'forslag', 'svaerhed', 'andet')),
  rating smallint check (rating between 1 and 5),
  message text not null check (char_length(message) between 3 and 4000),
  case_id text check (char_length(case_id) <= 40),
  page text check (char_length(page) <= 200),
  contact text check (char_length(contact) <= 200),
  client text check (char_length(client) <= 300),
  app_version text check (char_length(app_version) <= 40)
);

alter table public.feedback enable row level security;

-- Insert only. A signed-in player can only attach their own user id; anonymous players attach none.
drop policy if exists feedback_insert on public.feedback;
create policy feedback_insert on public.feedback
  for insert to anon, authenticated
  with check (user_id is null or user_id = (select auth.uid()));

revoke all on public.feedback from anon, authenticated;
grant insert (kind, rating, message, case_id, page, contact, client, app_version, user_id) on public.feedback to anon, authenticated;

create index if not exists feedback_created_at_idx on public.feedback (created_at desc);
