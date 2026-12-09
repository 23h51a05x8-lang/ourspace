-- V1 intentionally models two-person conversations only. Message content is
-- excluded until a compatible, reviewed E2EE protocol is selected.
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  member_low uuid not null references public.profiles (id) on delete cascade,
  member_high uuid not null references public.profiles (id) on delete cascade,
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint conversations_distinct_members check (member_low < member_high),
  constraint conversations_creator_is_member check (created_by = member_low or created_by = member_high),
  constraint conversations_unique_pair unique (member_low, member_high)
);

create index conversations_member_low_created_at_idx on public.conversations (member_low, created_at desc);
create index conversations_member_high_created_at_idx on public.conversations (member_high, created_at desc);

alter table public.conversations enable row level security;
revoke all on public.conversations from public, anon, authenticated, service_role;
grant select on public.conversations to authenticated;

create policy "Active members may read their one-to-one conversations"
  on public.conversations for select to authenticated
  using (
    public.current_account_is_active()
    and ((select auth.uid()) = member_low or (select auth.uid()) = member_high)
  );

create function public.open_one_to_one_conversation(p_other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $function$
declare
  caller_id uuid := auth.uid();
  first_member uuid;
  second_member uuid;
  caller_status public.account_status;
  other_status public.account_status;
  conversation_id uuid;
begin
  if caller_id is null then
    raise exception using errcode = '42501', message = 'Sign-in required';
  end if;
  if p_other_user_id is null or p_other_user_id = caller_id then
    raise exception using errcode = '22023', message = 'Choose another member';
  end if;

  select p.status into caller_status from public.profiles p where p.id = caller_id;
  select p.status into other_status from public.profiles p where p.id = p_other_user_id;
  if caller_status is distinct from 'active'::public.account_status
      or other_status is distinct from 'active'::public.account_status then
    raise exception using errcode = '42501', message = 'Active member account required';
  end if;

  first_member := least(caller_id, p_other_user_id);
  second_member := greatest(caller_id, p_other_user_id);

  insert into public.conversations (member_low, member_high, created_by)
  values (first_member, second_member, caller_id)
  on conflict (member_low, member_high) do nothing
  returning id into conversation_id;

  if conversation_id is null then
    select c.id into conversation_id
    from public.conversations c
    where c.member_low = first_member and c.member_high = second_member;
  end if;
  return conversation_id;
end
$function$;

revoke all on function public.open_one_to_one_conversation(uuid) from public, anon, authenticated, service_role;
grant execute on function public.open_one_to_one_conversation(uuid) to authenticated;
