-- Winter Break Practice: Supabase schema + Row Level Security
-- Run this whole file once in the Supabase dashboard -> SQL Editor (safe to re-run).
-- Then create the three Auth users (Authentication -> Users -> Add user, "Auto Confirm User" checked):
--   ethan@winterpractice.local, keira@winterpractice.local, parent@winterpractice.local
-- and run the PROFILE LINKS block at the bottom again (or the whole file) so each login gets its profile row.

-- =====================================================================
-- Tables
-- =====================================================================
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  role         text not null check (role in ('student', 'parent')),
  student_key  text,
  display_name text not null,
  -- a student must be linked to exactly one known student; a parent is linked to none
  constraint profiles_student_key_matches_role check (
    (role = 'student' and student_key is not null and student_key in ('ethan', 'keira')) or
    (role = 'parent'  and student_key is null)
  )
);

create table if not exists public.worksheet_progress (
  student_key text        not null check (student_key in ('ethan', 'keira')),
  day_index   int         not null check (day_index >= 0),
  subject     text        not null,
  payload     jsonb       not null,
  updated_at  timestamptz not null default now(),
  primary key (student_key, day_index, subject)
);

-- keep updated_at honest on every update
create or replace function public.ww_touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists worksheet_progress_touch on public.worksheet_progress;
create trigger worksheet_progress_touch
  before update on public.worksheet_progress
  for each row execute function public.ww_touch_updated_at();

-- =====================================================================
-- Helper functions (SECURITY DEFINER so policies can read profiles without RLS recursion)
-- =====================================================================
create or replace function public.ww_my_role()
returns text language sql stable security definer set search_path = '' as $$
  select p.role from public.profiles p where p.id = auth.uid()
$$;

create or replace function public.ww_my_student_key()
returns text language sql stable security definer set search_path = '' as $$
  select p.student_key from public.profiles p where p.id = auth.uid()
$$;

revoke all on function public.ww_my_role() from public;
revoke all on function public.ww_my_student_key() from public;
grant execute on function public.ww_my_role() to authenticated;
grant execute on function public.ww_my_student_key() to authenticated;

-- =====================================================================
-- Row Level Security
-- =====================================================================
alter table public.profiles enable row level security;
alter table public.worksheet_progress enable row level security;

-- privileges: signed-in users only; anon (not signed in) gets nothing
revoke all on public.profiles from anon;
revoke all on public.worksheet_progress from anon;
grant select on public.profiles to authenticated;
grant select, insert, update, delete on public.worksheet_progress to authenticated;

-- profiles: everyone can read their own row; the parent can read all rows.
-- No insert/update/delete policies: profiles are managed only from the dashboard/SQL editor,
-- so nobody can change their own role or student_key from the app.
drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "profiles: parent reads all" on public.profiles;
create policy "profiles: parent reads all" on public.profiles
  for select to authenticated
  using ((select public.ww_my_role()) = 'parent');

-- worksheet_progress: students -> only their own student_key (select / insert / update)
drop policy if exists "progress: student select own" on public.worksheet_progress;
create policy "progress: student select own" on public.worksheet_progress
  for select to authenticated
  using ((select public.ww_my_role()) = 'student' and student_key = (select public.ww_my_student_key()));

drop policy if exists "progress: student insert own" on public.worksheet_progress;
create policy "progress: student insert own" on public.worksheet_progress
  for insert to authenticated
  with check ((select public.ww_my_role()) = 'student' and student_key = (select public.ww_my_student_key()));

drop policy if exists "progress: student update own" on public.worksheet_progress;
create policy "progress: student update own" on public.worksheet_progress
  for update to authenticated
  using      ((select public.ww_my_role()) = 'student' and student_key = (select public.ww_my_student_key()))
  with check ((select public.ww_my_role()) = 'student' and student_key = (select public.ww_my_student_key()));

-- worksheet_progress: parent -> every student (select / insert / update / delete)
drop policy if exists "progress: parent select all" on public.worksheet_progress;
create policy "progress: parent select all" on public.worksheet_progress
  for select to authenticated
  using ((select public.ww_my_role()) = 'parent');

drop policy if exists "progress: parent insert all" on public.worksheet_progress;
create policy "progress: parent insert all" on public.worksheet_progress
  for insert to authenticated
  with check ((select public.ww_my_role()) = 'parent');

drop policy if exists "progress: parent update all" on public.worksheet_progress;
create policy "progress: parent update all" on public.worksheet_progress
  for update to authenticated
  using ((select public.ww_my_role()) = 'parent')
  with check ((select public.ww_my_role()) = 'parent');

drop policy if exists "progress: parent delete all" on public.worksheet_progress;
create policy "progress: parent delete all" on public.worksheet_progress
  for delete to authenticated
  using ((select public.ww_my_role()) = 'parent');

-- =====================================================================
-- PROFILE LINKS (run after the three Auth users exist; inserts nothing if they don't yet)
-- =====================================================================
insert into public.profiles (id, role, student_key, display_name)
select u.id, v.role, v.student_key, v.display_name
from (values
  ('ethan@winterpractice.local',  'student', 'ethan', 'Ethan'),
  ('keira@winterpractice.local',  'student', 'keira', 'Keira'),
  ('parent@winterpractice.local', 'parent',  null,    'Parent')
) as v(email, role, student_key, display_name)
join auth.users u on lower(u.email) = v.email
on conflict (id) do update
  set role = excluded.role, student_key = excluded.student_key, display_name = excluded.display_name;

-- Check: should list 3 rows once the users exist
-- select p.display_name, p.role, p.student_key, u.email from public.profiles p join auth.users u on u.id = p.id;
