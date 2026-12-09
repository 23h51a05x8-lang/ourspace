-- Invitations are only read/written by trusted Edge Functions.
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  created_by uuid not null references auth.users (id),
  invited_email text,
  expires_at timestamptz not null,
  redeemed_by uuid unique references auth.users (id),
  redeemed_at timestamptz,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint invitations_expiry_window check (expires_at > created_at),
  constraint invitations_redemption_pair check ((redeemed_by is null) = (redeemed_at is null))
);

create index invitations_active_expiry_idx
  on public.invitations (expires_at)
  where redeemed_at is null and revoked_at is null;

alter table public.invitations enable row level security;
revoke all on public.invitations from public, anon, authenticated;
grant select, insert, update, delete on public.invitations to service_role;

create function public.complete_invitation(p_token_hash text, p_user_id uuid, p_email text, p_display_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare invitation_id uuid;
begin
  select i.id into invitation_id
  from public.invitations i
  where i.token_hash = p_token_hash and i.redeemed_at is null and i.revoked_at is null
    and i.expires_at > now() and (i.invited_email is null or lower(i.invited_email) = lower(p_email))
  for update;
  if invitation_id is null then raise exception 'Invitation is invalid or unavailable'; end if;
  update public.invitations set redeemed_by = p_user_id, redeemed_at = now() where id = invitation_id;
  insert into public.profiles (id, display_name, status) values (p_user_id, p_display_name, 'active');
end;
$$;

revoke all on function public.complete_invitation(text, uuid, text, text) from public, anon, authenticated;
grant execute on function public.complete_invitation(text, uuid, text, text) to service_role;
