-- Streaks: a day counts if the student saved a daily recording OR sent a roleplay turn that day,
-- using the student's own calendar date (local_date).

-- 1. Roleplay turns need the speaker's local date too (CLAUDE.md data model gap).
--    No turns exist yet; the temporary default only covers any rows created before this migration.
alter table public.roleplay_turns
  add column local_date date not null default ((now() at time zone 'utc')::date);
alter table public.roleplay_turns alter column local_date drop default;

create index roleplay_turns_speaker_date_idx on public.roleplay_turns (speaker_id, local_date desc);

-- Same rule as recordings: may be in the past (sent from the offline queue later),
-- but not more than a day ahead of UTC.
drop policy "Only the current speaker can add a turn" on public.roleplay_turns;
create policy "Only the current speaker can add a turn"
  on public.roleplay_turns for insert to authenticated
  with check (
    speaker_id = (select auth.uid())
    and public.is_my_turn(roleplay_id::text)
    and local_date <= (now() at time zone 'utc')::date + 1
  );

-- 2. The streak for the signed-in student.
--    If they've spoken today: consecutive days ending today (active_today = true).
--    If not yet: consecutive days ending yesterday (still alive, "at risk").
--    Otherwise 0.
create function public.my_streak(p_local_date date)
returns table (days integer, active_today boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
begin
  if me is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;
  perform public.assert_plausible_local_date(p_local_date);

  return query
    with spoken as (
      -- Every day this student spoke: a saved recording or a sent roleplay turn.
      select r.local_date as d from public.recordings r where r.user_id = me and r.local_date <= p_local_date
      union
      select t.local_date from public.roleplay_turns t where t.speaker_id = me and t.local_date <= p_local_date
    ),
    anchor as (
      select
        case
          when exists (select 1 from spoken where spoken.d = p_local_date) then p_local_date
          when exists (select 1 from spoken where spoken.d = p_local_date - 1) then p_local_date - 1
        end as day,
        exists (select 1 from spoken where spoken.d = p_local_date) as today
    ),
    ranked as (
      select spoken.d, row_number() over (order by spoken.d desc) - 1 as rn
      from spoken, anchor
      where anchor.day is not null and spoken.d <= anchor.day
    )
    -- Walk back from the anchor while every day is present. After the first gap,
    -- (anchor - d) grows faster than the row number, so no later day can match again.
    select
      (select count(*)::integer from ranked, anchor where (anchor.day - ranked.d) = ranked.rn),
      (select anchor.today from anchor);
end;
$$;

revoke execute on function public.my_streak(date) from public, anon;
grant execute on function public.my_streak(date) to authenticated;
