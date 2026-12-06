-- Retreat registrations: public can insert, only listed admins can read/manage.

create table if not exists public.retreat_admins (
  email text primary key
);

create table if not exists public.retreat_registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  first_name text not null check (length(first_name) between 1 and 80),
  last_name text not null check (length(last_name) between 1 and 80),
  email text not null check (length(email) between 3 and 200),
  phone text not null check (length(phone) between 7 and 40),
  attendance text not null default 'full' check (attendance in ('full','partial')),
  attendance_note text check (length(attendance_note) <= 300),
  first_time boolean not null default false,
  roommate text check (length(roommate) <= 120),
  dietary text check (length(dietary) <= 500),
  medical text check (length(medical) <= 500),
  emergency_name text not null check (length(emergency_name) between 1 and 120),
  emergency_phone text not null check (length(emergency_phone) between 7 and 40),
  emergency_relation text check (length(emergency_relation) <= 60),
  comments text check (length(comments) <= 1000),
  status text not null default 'registered' check (status in ('registered','confirmed','waitlist','cancelled')),
  admin_notes text check (length(admin_notes) <= 1000)
);

create or replace function public.retreat_is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.retreat_admins a
                 where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email','')));
$$;

alter table public.retreat_admins enable row level security;
alter table public.retreat_registrations enable row level security;

create policy "admins see admin list" on public.retreat_admins for select to authenticated using (public.retreat_is_admin());

create policy "anyone can register" on public.retreat_registrations for insert to anon, authenticated
  with check (status = 'registered' and admin_notes is null);
create policy "admins read" on public.retreat_registrations for select to authenticated using (public.retreat_is_admin());
create policy "admins update" on public.retreat_registrations for update to authenticated using (public.retreat_is_admin()) with check (public.retreat_is_admin());
create policy "admins delete" on public.retreat_registrations for delete to authenticated using (public.retreat_is_admin());

revoke all on public.retreat_registrations, public.retreat_admins from anon, authenticated;
grant insert on public.retreat_registrations to anon, authenticated;
grant select, update, delete on public.retreat_registrations to authenticated;
grant select on public.retreat_admins to authenticated;
grant execute on function public.retreat_is_admin() to anon, authenticated;

-- Later additions (applied as migrations): retreat_clean trigger (proper case),
-- edit_token column + retreat_get_mine / retreat_update_mine / retreat_set_mine_cancelled RPCs for personal links.
