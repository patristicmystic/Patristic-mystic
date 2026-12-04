-- Run in the SQL editor of your own Supabase project. Do not expose service-role keys.
create table if not exists public.sanctuary_entries (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 kind text not null check(kind in ('study','prayer','encounter','bookmark','progress')),
 title text not null check(char_length(title) between 1 and 200),
 body text not null default '' check(char_length(body)<=20000),
 created_at timestamptz not null default now()
);
alter table public.sanctuary_entries enable row level security;
revoke all on public.sanctuary_entries from anon;
grant select,insert,delete,update on public.sanctuary_entries to authenticated;
create policy "read own" on public.sanctuary_entries for select to authenticated using(auth.uid()=user_id);
create policy "write own" on public.sanctuary_entries for insert to authenticated with check(auth.uid()=user_id);
create policy "update own" on public.sanctuary_entries for update to authenticated using(auth.uid()=user_id) with check(auth.uid()=user_id);
create policy "delete own" on public.sanctuary_entries for delete to authenticated using(auth.uid()=user_id);
-- Public curated catalog; owner edits in Supabase dashboard, not from the mobile client.
create table if not exists public.teachings (
 id uuid primary key default gen_random_uuid(), title text not null, pillar text not null check(pillar in ('Sonship','Union with God','Church Fathers','Living Spirit')), youtube_url text not null, description text not null default '', featured boolean not null default false, published boolean not null default false
);
alter table public.teachings enable row level security;
revoke all on public.teachings from anon,authenticated;
grant select on public.teachings to anon,authenticated;
create policy "published teachings" on public.teachings for select to anon,authenticated using(published);
-- Atomic per-account daily AI limit. No direct table access for clients.
create table if not exists public.ai_usage(user_id uuid not null references auth.users(id) on delete cascade, day date not null, count integer not null, primary key(user_id,day));
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon,authenticated;
create or replace function public.consume_ai_quota() returns boolean language plpgsql security definer set search_path='' as $$
declare n integer;
begin
 if auth.uid() is null then return false; end if;
 insert into public.ai_usage(user_id,day,count) values(auth.uid(),(now() at time zone 'utc')::date,1)
 on conflict(user_id,day) do update set count=public.ai_usage.count+1 where public.ai_usage.count<30 returning count into n;
 return n is not null;
end; $$;
revoke all on function public.consume_ai_quota() from public,anon;
grant execute on function public.consume_ai_quota() to authenticated;
