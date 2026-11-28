-- Daily prompt: one prompt per day, the same for everyone, with up to 2 rerolls per student per day.
--
-- Order: prompts are shuffled by md5(local_date || id). The base prompt is position 0, the same for
-- every student; each reroll moves that student one position further. No client can pick an
-- arbitrary prompt or reroll more than twice.

create table public.prompt_rerolls (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  local_date date not null,
  count smallint not null default 0 constraint prompt_rerolls_count_range check (count between 0 and 2),
  primary key (user_id, local_date)
);

alter table public.prompt_rerolls enable row level security;
revoke all on public.prompt_rerolls from anon, authenticated;
grant select on public.prompt_rerolls to authenticated;

create policy "Users read their own rerolls"
  on public.prompt_rerolls for select to authenticated
  using (user_id = (select auth.uid()));

-- The student's local date must be within a day of UTC (time zones span UTC-12 to UTC+14).
create function public.assert_plausible_local_date(p_local_date date)
returns void
language plpgsql
stable
set search_path = ''
as $$
declare
  utc_today date := (now() at time zone 'utc')::date;
begin
  if p_local_date is null or p_local_date < utc_today - 1 or p_local_date > utc_today + 1 then
    raise exception 'That date doesn''t look like today.' using errcode = '22008';
  end if;
end;
$$;

-- The prompt at a position in a given day's shuffled order.
create function public.prompt_at(p_local_date date, p_position integer)
returns public.prompts
language sql
stable
security definer
set search_path = ''
as $$
  select p.*
  from public.prompts p
  order by md5(p_local_date::text || ':' || p.id::text), p.id
  offset greatest(p_position, 0) % greatest((select count(*) from public.prompts), 1)
  limit 1;
$$;

create function public.daily_prompt(p_local_date date)
returns table (id bigint, text text, level public.english_level, topic text, rerolls_left integer)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  used integer;
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;
  perform public.assert_plausible_local_date(p_local_date);

  select coalesce(max(r.count), 0) into used
  from public.prompt_rerolls r
  where r.user_id = (select auth.uid()) and r.local_date = p_local_date;

  return query
    select p.id, p.text, p.level, p.topic, 2 - used
    from public.prompt_at(p_local_date, used) p
    where p.id is not null;
end;
$$;

create function public.reroll_prompt(p_local_date date)
returns table (id bigint, text text, level public.english_level, topic text, rerolls_left integer)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  new_count integer;
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;
  perform public.assert_plausible_local_date(p_local_date);

  insert into public.prompt_rerolls as r (user_id, local_date, count)
  values ((select auth.uid()), p_local_date, 1)
  on conflict (user_id, local_date) do update
    set count = r.count + 1
    where r.count < 2
  returning r.count into new_count;

  if new_count is null then
    raise exception 'No more new prompts today.' using errcode = 'P0001';
  end if;

  return query select * from public.daily_prompt(p_local_date);
end;
$$;

revoke execute on function public.assert_plausible_local_date(date) from public, anon;
revoke execute on function public.prompt_at(date, integer) from public, anon, authenticated;
revoke execute on function public.daily_prompt(date) from public, anon;
revoke execute on function public.reroll_prompt(date) from public, anon;
grant execute on function public.assert_plausible_local_date(date) to authenticated;
grant execute on function public.daily_prompt(date) to authenticated;
grant execute on function public.reroll_prompt(date) to authenticated;
