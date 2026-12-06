-- REVIEW DRAFT ONLY. Not a migration. Run only on an isolated, owner-approved
-- Supabase test project after checking existing schema and moderation staffing.
-- No application writes or deployment are performed by committing this file.
begin;
create table public.pm_circle_memberships (
 circle_id text not null check (circle_id in ('sonship','prayer','fathers','temple')),
 user_id uuid not null references auth.users(id) on delete cascade,
 active boolean not null default false,
 created_at timestamptz not null default now(),
 primary key(circle_id,user_id)
);
create table public.pm_circle_posts (
 id uuid primary key default gen_random_uuid(),
 circle_id text not null check (circle_id in ('sonship','prayer','fathers','temple')),
 author_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check (kind in ('discussion','prayer','testimony')),
 body text not null check (char_length(btrim(body)) between 1 and 1500),
 status text not null default 'pending' check (status in ('pending','approved','rejected')),
 created_at timestamptz not null default now()
);
create table public.pm_circle_blocks (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 blocked_user uuid not null references auth.users(id) on delete cascade,
 check(user_id<>blocked_user),
 primary key(user_id,blocked_user)
);
create table public.pm_circle_reports (
 id uuid primary key default gen_random_uuid(),
 reporter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 post_id uuid not null references public.pm_circle_posts(id) on delete cascade,
 reason text not null check(reason in ('harassment','privacy','unsafe','spam','other')),
 created_at timestamptz not null default now(),
 unique(reporter_id,post_id)
);
create index pm_circle_posts_feed_idx on public.pm_circle_posts(circle_id,created_at desc);
create index pm_circle_posts_author_idx on public.pm_circle_posts(author_id);
create index pm_circle_memberships_user_idx on public.pm_circle_memberships(user_id);
create index pm_circle_reports_post_idx on public.pm_circle_reports(post_id);
alter table public.pm_circle_memberships enable row level security;
alter table public.pm_circle_posts enable row level security;
alter table public.pm_circle_blocks enable row level security;
alter table public.pm_circle_reports enable row level security;
revoke all on public.pm_circle_memberships,public.pm_circle_posts,public.pm_circle_blocks,public.pm_circle_reports from public,anon,authenticated;
grant select on public.pm_circle_memberships to authenticated;
grant select,delete on public.pm_circle_posts to authenticated;
grant insert(circle_id,kind,body) on public.pm_circle_posts to authenticated;
grant select,delete on public.pm_circle_blocks to authenticated;
grant insert(blocked_user) on public.pm_circle_blocks to authenticated;
grant select on public.pm_circle_reports to authenticated;
grant insert(post_id,reason) on public.pm_circle_reports to authenticated;
-- Approved membership is provisioned by trusted moderators only; never via user metadata.
create policy pm_member_read on public.pm_circle_memberships for select to authenticated
 using (user_id=(select auth.uid()) and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false);
create policy pm_blocks_read on public.pm_circle_blocks for select to authenticated
 using (user_id=(select auth.uid()));
create policy pm_posts_read on public.pm_circle_posts for select to authenticated
 using (coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false and
 (author_id=(select auth.uid()) or
 (status='approved' and exists(select 1 from public.pm_circle_memberships m where m.circle_id=pm_circle_posts.circle_id and m.user_id=(select auth.uid()) and m.active)
 and not exists(select 1 from public.pm_circle_blocks b where b.user_id=(select auth.uid()) and b.blocked_user=pm_circle_posts.author_id))));
create policy pm_posts_submit on public.pm_circle_posts for insert to authenticated
 with check (author_id=(select auth.uid()) and status='pending' and coalesce((auth.jwt()->>'is_anonymous')::boolean,false)=false
 and exists(select 1 from public.pm_circle_memberships m where m.circle_id=pm_circle_posts.circle_id and m.user_id=(select auth.uid()) and m.active));
create policy pm_posts_withdraw on public.pm_circle_posts for delete to authenticated
 using (author_id=(select auth.uid()));
create policy pm_blocks_create on public.pm_circle_blocks for insert to authenticated
 with check (user_id=(select auth.uid()) and blocked_user<>(select auth.uid())
 and exists(select 1 from public.pm_circle_posts p where p.author_id=blocked_user and p.status='approved'));
create policy pm_blocks_remove on public.pm_circle_blocks for delete to authenticated
 using (user_id=(select auth.uid()));
create policy pm_reports_read on public.pm_circle_reports for select to authenticated
 using (reporter_id=(select auth.uid()));
create policy pm_reports_submit on public.pm_circle_reports for insert to authenticated
 with check (reporter_id=(select auth.uid()) and exists(select 1 from public.pm_circle_posts p where p.id=post_id and p.status='approved' and p.author_id<>(select auth.uid())));
-- No authenticated UPDATE grant, no user-managed membership, no anonymous grants.
-- Moderator review via privileged operator only; approved posts are not editable
-- by the author (withdraw and resubmit). No private journal tables are referenced.
commit;
