begin;
select plan(15);

select ok(to_regclass('public.conversations') is not null, 'one-to-one conversations table exists');
select ok((select c.relrowsecurity from pg_class c where c.oid = 'public.conversations'::regclass), 'RLS is enabled');
select ok(has_table_privilege('authenticated', 'public.conversations', 'select'), 'authenticated members may query through RLS');
select ok(not has_table_privilege('anon', 'public.conversations', 'select'), 'anonymous users have no table access');
select ok(not has_table_privilege('authenticated', 'public.conversations', 'insert'), 'clients cannot insert conversation rows directly');
select ok(has_function_privilege('authenticated', 'public.open_one_to_one_conversation(uuid)', 'execute'), 'authenticated users may open a conversation through the guarded function');
select ok(not has_function_privilege('anon', 'public.open_one_to_one_conversation(uuid)', 'execute'), 'anonymous users cannot execute the conversation function');

insert into auth.users (id, aud, role, email, created_at, updated_at)
values
  ('11111111-1111-1111-1111-111111111111', 'authenticated', 'authenticated', 'member-a@example.invalid', now(), now()),
  ('22222222-2222-2222-2222-222222222222', 'authenticated', 'authenticated', 'member-b@example.invalid', now(), now()),
  ('33333333-3333-3333-3333-333333333333', 'authenticated', 'authenticated', 'member-c@example.invalid', now(), now()),
  ('44444444-4444-4444-4444-444444444444', 'authenticated', 'authenticated', 'member-d@example.invalid', now(), now()),
  ('55555555-5555-5555-5555-555555555555', 'authenticated', 'authenticated', 'member-pending@example.invalid', now(), now());

insert into public.profiles (id, display_name, status)
values
  ('11111111-1111-1111-1111-111111111111', 'Member A', 'active'),
  ('22222222-2222-2222-2222-222222222222', 'Member B', 'active'),
  ('33333333-3333-3333-3333-333333333333', 'Member C', 'active'),
  ('44444444-4444-4444-4444-444444444444', 'Member D', 'active'),
  ('55555555-5555-5555-5555-555555555555', 'Pending member', 'pending');

insert into public.conversations (id, member_low, member_high, created_by)
values (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '11111111-1111-1111-1111-111111111111',
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111'
);

set local role authenticated;
select set_config('request.jwt.claim.sub', '', true);
select throws_ok(
  $$select public.open_one_to_one_conversation('00000000-0000-0000-0000-000000000001'::uuid)$$,
  '42501',
  'Sign-in required',
  'missing authenticated identity is rejected'
);
select set_config('request.jwt.claim.sub', '55555555-5555-5555-5555-555555555555', true);
select throws_ok(
  $$select public.open_one_to_one_conversation('11111111-1111-1111-1111-111111111111'::uuid)$$,
  '42501',
  'Active member account required',
  'non-active caller is rejected'
);
select is((select count(*)::integer from public.conversations), 0, 'pending member cannot read conversations');

select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', true);
select is(
  public.open_one_to_one_conversation('22222222-2222-2222-2222-222222222222'::uuid),
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'::uuid,
  'active member reuses an existing one-to-one conversation'
);
select is(public.open_one_to_one_conversation('33333333-3333-3333-3333-333333333333'::uuid), public.open_one_to_one_conversation('33333333-3333-3333-3333-333333333333'::uuid), 'repeated open requests return the same conversation');
select is((select count(*)::integer from public.conversations), 2, 'active member reads only their two conversations');

select set_config('request.jwt.claim.sub', '33333333-3333-3333-3333-333333333333', true);
select is((select count(*)::integer from public.conversations), 1, 'conversation partner reads their shared conversation');

select set_config('request.jwt.claim.sub', '44444444-4444-4444-4444-444444444444', true);
select is((select count(*)::integer from public.conversations), 0, 'unrelated active member cannot read another pair conversation');
reset role;

select * from finish();
rollback;
