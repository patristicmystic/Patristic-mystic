-- Apply after schema.sql. Progress is scoped to the signed-in account.
create table if not exists public.study_progress (
 user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
 lesson_id text not null check(lesson_id in ('image','adoption','glory','participation','ignatius','irenaeus','discernment','prayer','temple','veil','sonship:creation','sonship:temple','sonship:last-adam','sonship:adoption','sonship:union','sonship:participation','sonship:priesthood','sonship:glory')),
 completed_at timestamptz not null default now(),
 primary key(user_id,lesson_id)
);
alter table public.study_progress enable row level security;
revoke all on public.study_progress from anon, authenticated;
grant select, insert, delete on public.study_progress to authenticated;
create policy "progress own read" on public.study_progress for select to authenticated using (auth.uid()=user_id);
create policy "progress own insert" on public.study_progress for insert to authenticated with check (auth.uid()=user_id);
create policy "progress own delete" on public.study_progress for delete to authenticated using (auth.uid()=user_id);
