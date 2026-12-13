-- Team play: chat/comments, team roles, votes and the shared final report.
alter table public.room_records drop constraint collection_known;
alter table public.room_records add constraint collection_known
  check (collection in ('marker','locationNote','alibiTag','alibiNote','selection','boardNode','boardEdge','progress',
                        'chat','role','vote','teamReport'));
