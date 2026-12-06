-- Development candidate only. Apply to an isolated test database first.
-- Requires pm_private.has_active_session() from the existing session-security migration.
create table public.reading_sync (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null check (revision > 0 and revision < 9007199254740991),
 payload jsonb not null check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 1048576)
);
alter table public.reading_sync enable row level security;
revoke all on public.reading_sync from public, anon, authenticated;
grant select, insert on public.reading_sync to authenticated;
grant update (revision, payload) on public.reading_sync to authenticated;
create policy reading_sync_select on public.reading_sync for select to authenticated
 using ((select auth.uid())=user_id and (select pm_private.has_active_session()));
create policy reading_sync_insert on public.reading_sync for insert to authenticated
 with check ((select auth.uid())=user_id and (select pm_private.has_active_session()) and revision=1);
create policy reading_sync_update on public.reading_sync for update to authenticated
 using ((select auth.uid())=user_id and (select pm_private.has_active_session()))
 with check ((select auth.uid())=user_id and (select pm_private.has_active_session()));
-- No anonymous access, no public deletion, no credentials or private manuscript text.
-- Account deletion cascades through the user foreign key.

-- Enforce monotonic revisions in the database, not only in the app.
create function pm_private.enforce_reading_sync_revision() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.revision <> old.revision+1 or new.user_id <> old.user_id then
  raise exception 'Invalid reading sync revision';
 end if;
 return new;
end;
$$;
revoke all on function pm_private.enforce_reading_sync_revision() from public, anon, authenticated;
create trigger reading_sync_revision before update on public.reading_sync
for each row execute function pm_private.enforce_reading_sync_revision();
