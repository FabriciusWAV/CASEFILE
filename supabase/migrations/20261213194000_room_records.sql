-- CASEFILE — shared investigation rooms (applied to project "CASEFILE", ref nrwozvnxntbhilycqmkt).
-- One row per shared record (marker, board card, alibi tag ...). Last-writer-wins per record.
create table public.room_records (
  room        text        not null,
  collection  text        not null,
  id          text        not null,
  data        jsonb       not null default '{}'::jsonb,
  updated_at  bigint      not null,
  author      text        not null,
  author_name text        not null default '',
  deleted     boolean     not null default false,
  created_at  timestamptz not null default now(),
  primary key (room, collection, id),
  constraint room_format check (room ~ '^[a-z0-9-]{6,64}$'),
  constraint collection_known check (collection in ('marker','alibiTag','alibiNote','selection','boardNode','boardEdge','progress')),
  constraint id_len check (char_length(id) between 1 and 80),
  constraint author_len check (char_length(author) between 1 and 64 and char_length(author_name) <= 40),
  constraint data_size check (octet_length(data::text) <= 16384)
);

-- No direct table access for API roles: everything goes through the functions below,
-- so nobody can enumerate rooms. Knowing a room code is what grants access to it.
alter table public.room_records enable row level security;
revoke all on public.room_records from anon, authenticated;

create or replace function public.get_room_records(p_room text)
returns setof public.room_records
language sql stable security definer set search_path = ''
as $$
  select * from public.room_records
  where room = p_room and p_room ~ '^[a-z0-9-]{6,64}$'
  order by updated_at;
$$;

create or replace function public.upsert_room_record(
  p_room text, p_collection text, p_id text, p_data jsonb, p_updated_at bigint,
  p_author text, p_author_name text, p_deleted boolean default false
) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  n int;
begin
  if (select count(*) from public.room_records where room = p_room) >= 3000
     and not exists (select 1 from public.room_records where room = p_room and collection = p_collection and id = p_id) then
    raise exception 'room is full';
  end if;
  insert into public.room_records as r (room, collection, id, data, updated_at, author, author_name, deleted)
  values (p_room, p_collection, p_id, coalesce(p_data, '{}'::jsonb), p_updated_at, p_author, coalesce(p_author_name, ''), coalesce(p_deleted, false))
  on conflict (room, collection, id) do update
    set data = excluded.data, updated_at = excluded.updated_at, author = excluded.author,
        author_name = excluded.author_name, deleted = excluded.deleted
    where excluded.updated_at > r.updated_at
       or (excluded.updated_at = r.updated_at and excluded.author > r.author);
  get diagnostics n = row_count;
  return n > 0;
end;
$$;

revoke all on function public.get_room_records(text) from public;
revoke all on function public.upsert_room_record(text, text, text, jsonb, bigint, text, text, boolean) from public;
grant execute on function public.get_room_records(text) to anon, authenticated;
grant execute on function public.upsert_room_record(text, text, text, jsonb, bigint, text, text, boolean) to anon, authenticated;
