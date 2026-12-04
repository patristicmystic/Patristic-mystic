-- Apply after schema.sql and v4_migration.sql.
create table if not exists public.research_bookmarks (
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 record_id text not null check(record_id in ('adoption','image','glory','participation','ignatius','irenaeus','discernment','veil')),
 created_at timestamptz not null default now(), primary key(user_id,record_id)
);
alter table public.research_bookmarks enable row level security;
revoke all on public.research_bookmarks from anon,authenticated;
grant select,insert,delete on public.research_bookmarks to authenticated;
create policy "research read own" on public.research_bookmarks for select to authenticated using(auth.uid()=user_id);
create policy "research insert own" on public.research_bookmarks for insert to authenticated with check(auth.uid()=user_id);
create policy "research delete own" on public.research_bookmarks for delete to authenticated using(auth.uid()=user_id);
-- Administrators are explicitly provisioned by the project owner in SQL, never by a client.
create table if not exists public.ministry_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.ministry_admins enable row level security;
revoke all on public.ministry_admins from anon,authenticated;
grant select on public.ministry_admins to authenticated;
create policy "admin own role" on public.ministry_admins for select to authenticated using(auth.uid()=user_id);
grant insert,update,delete on public.teachings to authenticated;
create policy "admin read drafts" on public.teachings for select to authenticated using(exists(select 1 from public.ministry_admins where user_id=auth.uid()));
create policy "admin insert teaching" on public.teachings for insert to authenticated with check(exists(select 1 from public.ministry_admins where user_id=auth.uid()));
create policy "admin update teaching" on public.teachings for update to authenticated using(exists(select 1 from public.ministry_admins where user_id=auth.uid())) with check(exists(select 1 from public.ministry_admins where user_id=auth.uid()));
create policy "admin delete teaching" on public.teachings for delete to authenticated using(exists(select 1 from public.ministry_admins where user_id=auth.uid()));
-- Owner provisioning example: insert into public.ministry_admins(user_id) values ('YOUR_AUTH_USER_UUID');
