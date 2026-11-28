-- Profile stats for the signed-in student, in one call:
--   days / active_today  current streak (same rules as my_streak)
--   best_streak          longest run of consecutive speaking days ever
--   total_ms             total time spoken (own recordings + own roleplay turns)
--   week                 the days spoken among the last 7 (p_local_date - 6 .. p_local_date)
-- A day counts if the student saved a recording or sent a roleplay turn (their local date).
create function public.my_stats(p_local_date date)
returns table (days integer, active_today boolean, best_streak integer, total_ms bigint, week date[])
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
      select r.local_date as d from public.recordings r where r.user_id = me and r.local_date <= p_local_date
      union
      select t.local_date from public.roleplay_turns t where t.speaker_id = me and t.local_date <= p_local_date
    ),
    -- Gaps and islands: consecutive days share the same (day - row number).
    islands as (
      select count(*)::integer as len, max(g.d) as last_day
      from (select spoken.d, spoken.d - (row_number() over (order by spoken.d))::integer as grp from spoken) g
      group by g.grp
    ),
    current_run as (
      -- The run that ends today, or else yesterday (still alive).
      select coalesce(max(islands.len) filter (where islands.last_day >= p_local_date - 1), 0) as len
      from islands
    )
    select
      (select current_run.len from current_run),
      exists (select 1 from spoken where spoken.d = p_local_date),
      coalesce((select max(islands.len) from islands), 0),
      (select coalesce(sum(r.duration_ms), 0) from public.recordings r where r.user_id = me)::bigint
        + (select coalesce(sum(t.duration_ms), 0) from public.roleplay_turns t where t.speaker_id = me)::bigint,
      coalesce(
        (select array_agg(spoken.d order by spoken.d) from spoken where spoken.d > p_local_date - 7),
        '{}'::date[]
      );
end;
$$;

revoke execute on function public.my_stats(date) from public, anon;
grant execute on function public.my_stats(date) to authenticated;
