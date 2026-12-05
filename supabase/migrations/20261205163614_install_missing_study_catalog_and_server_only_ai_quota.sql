begin;
create table public.teachings (
 id uuid primary key default gen_random_uuid(), title text not null check(char_length(title) between 1 and 250), pillar text not null check(pillar in ('Sonship','Union with God','Church Fathers','Living Spirit','Living Temple')), youtube_url text not null, description text not null default '', featured boolean not null default false, published boolean not null default false
);
alter table public.teachings enable row level security;
revoke all on public.teachings from anon,authenticated;
grant select on public.teachings to anon,authenticated;
create policy "published teachings" on public.teachings for select to anon,authenticated using(published);
-- Apply after schema.sql. Progress is scoped to the signed-in account.
create table if not exists public.study_progress (
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 lesson_id text not null check(lesson_id in ('image','adoption','glory','participation','ignatius','irenaeus','discernment','prayer','temple','veil')),
 completed_at timestamptz not null default now(),
 primary key(user_id,lesson_id)
);
alter table public.study_progress enable row level security;
revoke all on public.study_progress from anon, authenticated;
grant select, insert, delete on public.study_progress to authenticated;
create policy "progress own read" on public.study_progress for select to authenticated using (auth.uid()=user_id);
create policy "progress own insert" on public.study_progress for insert to authenticated with check (auth.uid()=user_id);
create policy "progress own delete" on public.study_progress for delete to authenticated using (auth.uid()=user_id);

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

create table public.ai_usage (
 user_id uuid not null references auth.users(id) on delete cascade, day date not null, count integer not null check(count between 1 and 30), primary key(user_id,day)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from public,anon,authenticated;
grant select,insert,update,delete on public.ai_usage to service_role;
create function public.pm_consume_ai_quota(p_user_id uuid) returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 if p_user_id is null then return false; end if;
 insert into public.ai_usage(user_id,day,count) values(p_user_id,(now() at time zone 'utc')::date,1)
 on conflict(user_id,day) do update set count=public.ai_usage.count+1 where public.ai_usage.count<30 returning count into n;
 return n is not null;
end; $$;
revoke all on function public.pm_consume_ai_quota(uuid) from public,anon,authenticated;
grant execute on function public.pm_consume_ai_quota(uuid) to service_role;
create policy "progress active session" on public.study_progress as restrictive for all to authenticated using((select pm_private.has_active_session())) with check((select pm_private.has_active_session()));
create policy "research active session" on public.research_bookmarks as restrictive for all to authenticated using((select pm_private.has_active_session())) with check((select pm_private.has_active_session()));
create policy "admin active session" on public.ministry_admins as restrictive for select to authenticated using((select pm_private.has_active_session()));
commit;
