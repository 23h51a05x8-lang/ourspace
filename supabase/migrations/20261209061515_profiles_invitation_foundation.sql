-- OurSpace Phase 1 foundation. Applied to the connected Supabase project.
-- No owner role or public invite redemption path is created here; those require
-- a reviewed server-side bootstrap and invitation flow.

create type public.account_status as enum ('pending', 'active', 'suspended', 'deleted');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 80),
  status public.account_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, display_name) on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

create policy "Members may read active profiles"
  on public.profiles for select to authenticated
  using (status = 'active' or id = (select auth.uid()));

create policy "Users may create their own pending profile"
  on public.profiles for insert to authenticated
  with check (id = (select auth.uid()) and status = 'pending');

create policy "Users may update their own display name"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()) and status = 'active')
  with check (id = (select auth.uid()) and status = 'active');

create function public.current_account_is_active()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.status = 'active'
  );
$$;

revoke all on function public.current_account_is_active() from public, anon;
grant execute on function public.current_account_is_active() to authenticated;
