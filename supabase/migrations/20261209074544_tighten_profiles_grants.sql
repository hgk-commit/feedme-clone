-- The project's default privileges gave anon and authenticated table-wide
-- access to public.profiles, which overrode the column-level grant in the
-- previous migration. Reset to the intended minimum: owners read their row
-- and edit only display_name; anon has no access.

revoke all on public.profiles from anon, authenticated;

grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
