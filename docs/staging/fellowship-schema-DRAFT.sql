-- DRAFT ONLY: isolated staging review, not an applied migration.
-- No production use until moderation, rate limiting, deletion and RLS tests pass.
-- The server must explicitly enroll test members. The client flag is not an authorization boundary.
-- Rate limits and moderator operating procedures remain release blockers.
begin;
create table public.pm_fellowship_members (
 user_id uuid primary key references auth.users(id) on delete cascade,
 enabled boolean not null default false
);
alter table public.pm_fellowship_members enable row level security;
revoke all on public.pm_fellowship_members from public,anon,authenticated;
grant select on public.pm_fellowship_members to authenticated;
grant all on public.pm_fellowship_members to service_role;
create policy fellowship_member_self on public.pm_fellowship_members for select to authenticated using(user_id=(select auth.uid()));
create table public.pm_fellowship_posts (
 id uuid primary key default gen_random_uuid(),
 author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check(kind in ('prayer','testimony','discussion')),
 body text not null check(char_length(btrim(body)) between 1 and 2000),
 display_name text not null check(char_length(btrim(display_name)) between 1 and 40),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table public.pm_fellowship_blocks (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 blocked_id uuid not null references auth.users(id) on delete cascade,
 primary key(user_id,blocked_id), check(user_id<>blocked_id)
);
create table public.pm_fellowship_reports (
 id uuid primary key default gen_random_uuid(),
 reporter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 post_id uuid not null references public.pm_fellowship_posts(id) on delete cascade,
 reason text not null check(reason in ('harassment','privacy','spam','unsafe','other')),
 created_at timestamptz not null default now(),
 unique(reporter_id,post_id)
);
alter table public.pm_fellowship_posts enable row level security;
alter table public.pm_fellowship_blocks enable row level security;
alter table public.pm_fellowship_reports enable row level security;
revoke all on public.pm_fellowship_posts,public.pm_fellowship_blocks,public.pm_fellowship_reports from public,anon,authenticated;
grant select,delete on public.pm_fellowship_posts to authenticated;
grant insert(kind,body,display_name) on public.pm_fellowship_posts to authenticated;
grant select,delete on public.pm_fellowship_blocks to authenticated;
grant insert(blocked_id) on public.pm_fellowship_blocks to authenticated;
grant select on public.pm_fellowship_reports to authenticated;
grant insert(post_id,reason) on public.pm_fellowship_reports to authenticated;
grant all on public.pm_fellowship_posts,public.pm_fellowship_blocks,public.pm_fellowship_reports to service_role;
create policy own_blocks_read on public.pm_fellowship_blocks for select to authenticated using(user_id=(select auth.uid()));
create policy own_blocks_insert on public.pm_fellowship_blocks for insert to authenticated with check(user_id=(select auth.uid()));
create policy own_blocks_delete on public.pm_fellowship_blocks for delete to authenticated using(user_id=(select auth.uid()));
create policy fellowship_visible on public.pm_fellowship_posts for select to authenticated using(
 author_id=(select auth.uid()) or (status='approved' and not exists(
 select 1 from public.pm_fellowship_blocks b where b.user_id=(select auth.uid()) and b.blocked_id=author_id
 )));
create policy fellowship_submit on public.pm_fellowship_posts for insert to authenticated with check(author_id=(select auth.uid()) and status='pending');
create policy fellowship_withdraw on public.pm_fellowship_posts for delete to authenticated using(author_id=(select auth.uid()));
create policy report_own_read on public.pm_fellowship_reports for select to authenticated using(reporter_id=(select auth.uid()));
create policy report_visible_post on public.pm_fellowship_reports for insert to authenticated with check(
 reporter_id=(select auth.uid()) and exists(select 1 from public.pm_fellowship_posts p where p.id=post_id and p.status='approved' and p.author_id<>(select auth.uid()))
);
create index pm_fellowship_feed on public.pm_fellowship_posts(status,created_at desc);
create index pm_fellowship_author on public.pm_fellowship_posts(author_id,created_at desc);
-- Restrictive membership policy intersects with all action-specific policies.
create policy pm_fellowship_posts_members_only on public.pm_fellowship_posts as restrictive for all to authenticated using (exists(select 1 from public.pm_fellowship_members m where m.user_id=(select auth.uid()) and m.enabled)) with check (exists(select 1 from public.pm_fellowship_members m where m.user_id=(select auth.uid()) and m.enabled));
-- Restrictive membership policy intersects with all action-specific policies.
create policy pm_fellowship_blocks_members_only on public.pm_fellowship_blocks as restrictive for all to authenticated using (exists(select 1 from public.pm_fellowship_members m where m.user_id=(select auth.uid()) and m.enabled)) with check (exists(select 1 from public.pm_fellowship_members m where m.user_id=(select auth.uid()) and m.enabled));
-- Restrictive membership policy intersects with all action-specific policies.
create policy pm_fellowship_reports_members_only on public.pm_fellowship_reports as restrictive for all to authenticated using (exists(select 1 from public.pm_fellowship_members m where m.user_id=(select auth.uid()) and m.enabled)) with check (exists(select 1 from public.pm_fellowship_members m where m.user_id=(select auth.uid()) and m.enabled));
commit;
