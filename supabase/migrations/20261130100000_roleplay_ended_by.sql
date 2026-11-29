-- Tell the other person when a scene is ended early.
--
-- ended_by: who tapped End. Null when the scene finished on its last turn, or was closed because
--           a friendship was removed (so nobody learns they were unfriended).
-- end_seen: false until the other person has seen the "ended" notice.

alter table public.roleplays
  add column ended_by uuid references public.profiles (id) on delete set null,
  add column end_seen boolean not null default true,
  add constraint roleplays_ended_by_is_participant
    check (ended_by is null or ended_by in (user_a, user_b));

-- Same as before, plus who ended it.
create or replace function public.end_roleplay(roleplay_id uuid)
returns public.roleplays
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.roleplays;
begin
  update public.roleplays r
    set status = 'finished', finished_at = now(), current_turn_user = null,
        ended_by = (select auth.uid()), end_seen = false
    where r.id = end_roleplay.roleplay_id
      and (select auth.uid()) in (r.user_a, r.user_b)
      and r.status = 'active'
    returning * into result;

  if not found then
    raise exception 'Active roleplay not found.' using errcode = 'P0002';
  end if;

  return result;
end;
$$;

-- The other person has seen the notice. Does nothing if there is nothing to acknowledge.
create function public.acknowledge_roleplay_end(roleplay_id uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$
  update public.roleplays r
    set end_seen = true
    where r.id = acknowledge_roleplay_end.roleplay_id
      and r.status = 'finished'
      and r.end_seen = false
      and (select auth.uid()) in (r.user_a, r.user_b)
      and r.ended_by is distinct from (select auth.uid());
$$;

-- Scenes my partner ended that I haven't been told about yet.
create function public.my_unseen_endings()
returns table (id uuid, scene_title text, partner_name text)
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

  return query
    select r.id, s.title, p.display_name
    from public.roleplays r
    join public.scenes s on s.id = r.scene_id
    join public.profiles p on p.id = r.ended_by
    where me in (r.user_a, r.user_b)
      and r.status = 'finished'
      and r.end_seen = false
      and r.ended_by is not null
      and r.ended_by <> me
    order by r.finished_at desc;
end;
$$;

-- The inbox gains ended_by_partner (return type changes, so drop and recreate).
drop function public.roleplay_inbox();

create function public.roleplay_inbox()
returns table (
  id uuid,
  scene_id bigint,
  scene_title text,
  topic_name text,
  topic_icon text,
  level public.english_level,
  status public.roleplay_status,
  i_am_a boolean,
  my_role text,
  partner_id uuid,
  partner_name text,
  needs_me boolean,
  turns_done integer,
  total_turns integer,
  last_activity timestamptz,
  ended_by_partner boolean
)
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

  return query
    select
      r.id,
      s.id,
      s.title,
      t.name,
      t.icon,
      s.level,
      r.status,
      r.user_a = me,
      case when r.user_a = me then s.role_a else s.role_b end,
      p.id,
      p.display_name,
      (r.status = 'active' and r.current_turn_user = me) or (r.status = 'invited' and r.user_b = me),
      coalesce(tc.n, 0),
      s.turns_per_role * 2,
      greatest(r.created_at, r.finished_at, tc.last_at),
      r.ended_by is not null and r.ended_by <> me
    from public.roleplays r
    join public.scenes s on s.id = r.scene_id
    join public.topics t on t.id = s.topic_id
    join public.profiles p on p.id = case when r.user_a = me then r.user_b else r.user_a end
    left join lateral (
      select count(*)::integer as n, max(rt.created_at) as last_at
      from public.roleplay_turns rt
      where rt.roleplay_id = r.id
    ) tc on true
    where me in (r.user_a, r.user_b)
      and r.status <> 'declined'
    order by greatest(r.created_at, r.finished_at, tc.last_at) desc;
end;
$$;

revoke execute on function public.acknowledge_roleplay_end(uuid) from public, anon;
revoke execute on function public.my_unseen_endings() from public, anon;
revoke execute on function public.roleplay_inbox() from public, anon;

grant execute on function public.acknowledge_roleplay_end(uuid) to authenticated;
grant execute on function public.my_unseen_endings() to authenticated;
grant execute on function public.roleplay_inbox() to authenticated;
