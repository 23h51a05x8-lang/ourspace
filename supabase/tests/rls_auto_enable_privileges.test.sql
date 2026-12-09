begin;
select plan(4);

select ok(
  coalesce(not has_function_privilege('anon', to_regprocedure('public.rls_auto_enable()'), 'execute'), true),
  'anon cannot directly execute the RLS auto-enable helper'
);

select ok(
  coalesce(not has_function_privilege('authenticated', to_regprocedure('public.rls_auto_enable()'), 'execute'), true),
  'authenticated cannot directly execute the RLS auto-enable helper'
);

select ok(
  coalesce(not has_function_privilege('service_role', to_regprocedure('public.rls_auto_enable()'), 'execute'), true),
  'service_role has no direct grant on the RLS auto-enable helper'
);

select ok(
  to_regprocedure('public.rls_auto_enable()') is null
  or exists (
    select 1
    from pg_event_trigger e
    join pg_proc p on p.oid = e.evtfoid
    where p.oid = to_regprocedure('public.rls_auto_enable()')
      and e.evtenabled <> 'D'
  ),
  'the automatic RLS event trigger remains enabled when the helper exists'
);

select * from finish();
rollback;
