-- Script errors from players' browsers during the alpha. Insert only; read it in the dashboard
-- (Table editor → client_errors). No account id is stored: only the error, the page and the browser.
create table if not exists public.client_errors (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  message text not null check (char_length(message) between 1 and 500),
  source text check (char_length(source) <= 300),
  stack text check (char_length(stack) <= 2000),
  page text check (char_length(page) <= 200),
  client text check (char_length(client) <= 300),
  app_version text check (char_length(app_version) <= 40)
);

alter table public.client_errors enable row level security;

drop policy if exists client_errors_insert on public.client_errors;
create policy client_errors_insert on public.client_errors
  for insert to anon, authenticated
  with check (true);

revoke all on public.client_errors from anon, authenticated;
grant insert (message, source, stack, page, client, app_version) on public.client_errors to anon, authenticated;

create index if not exists client_errors_created_at_idx on public.client_errors (created_at desc);
