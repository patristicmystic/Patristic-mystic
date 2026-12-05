create schema pm_private;
revoke all on schema pm_private from public, anon, authenticated;
grant usage on schema pm_private to authenticated;
create function pm_private.has_active_session() returns boolean
language sql stable security definer set search_path = ''
as $$
 select exists (
  select 1 from auth.sessions s
  where s.id = case when (auth.jwt()->>'session_id') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then (auth.jwt()->>'session_id')::uuid else null end
    and s.user_id = (select auth.uid())
    and (s.not_after is null or s.not_after > now())
 )
$$;
revoke all on function pm_private.has_active_session() from public, anon, authenticated;
grant execute on function pm_private.has_active_session() to authenticated;
create policy "pm_journal_active_session" on public.sanctuary_entries as restrictive for all to authenticated
using ((select pm_private.has_active_session())) with check ((select pm_private.has_active_session()));
create policy "pm_photo_active_session" on storage.objects as restrictive for all to authenticated
using (bucket_id <> 'profile-photos' or (select pm_private.has_active_session()))
with check (bucket_id <> 'profile-photos' or (select pm_private.has_active_session()));
