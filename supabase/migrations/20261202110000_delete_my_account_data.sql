-- Account deletion, step "data": removes every row that belongs to the signed-in student.
-- Called by the server route (app/api/account/route.ts) with the student's own session, after it
-- has deleted their Storage files and before it deletes their auth user.
--
-- It takes no user id: it can only ever delete the caller's own account (auth.uid()).
-- Deleting the profile cascades (see the foreign keys) to:
--   recordings (+ recording_groups, reports on them), friendships (sent and received),
--   roleplays they're in (+ all turns of those roleplays, for both people), group_members,
--   reports they made, blocks (either direction), prompt_rerolls.
-- roleplays.ended_by / current_turn_user pointing at them would be set null, but those
-- roleplays are deleted anyway because they're a participant.

create function public.delete_my_account_data()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;

  delete from public.profiles where id = me;
end;
$$;

revoke execute on function public.delete_my_account_data() from public, anon;
grant execute on function public.delete_my_account_data() to authenticated;
