-- This helper is installed by the connected Supabase project, not by the
-- checked-in base migrations. Restrict its Data API execution without
-- removing the event trigger that automatically enables RLS for public tables.
do $migration$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke all on function public.rls_auto_enable() from public, anon, authenticated, service_role';
  end if;
end
$migration$;
