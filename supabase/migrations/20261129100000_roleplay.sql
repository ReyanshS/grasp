-- Roleplay with friends: invites with a spam guard, cancelling invites, ending shared roleplays
-- when a friendship is removed, and the inbox.
--
-- Turn rules are unchanged from the initial schema and enforced in the database, not the UI:
--   * RLS "Only the current speaker can add a turn": speaker_id = auth.uid() and is_my_turn()
--   * storage "Current speaker uploads roleplay turn files": is_my_turn() on the folder
--   * trigger check_roleplay_turn: locks the roleplay, requires status active, speaker =
--     current_turn_user and turn_index = the next index
--
-- Declined and cancelled invites are never shown to anyone (same idea as friend requests):
-- they just drop out of both inboxes. Rows are kept (status 'declined'), never deleted, so
-- Realtime sends an UPDATE that RLS can check instead of an unfiltered DELETE.

-- =====================================================================
-- Invites go through one function (spam guard), not direct inserts.
-- =====================================================================

drop policy "Users invite friends to a roleplay" on public.roleplays;
revoke insert on public.roleplays from authenticated;

-- Invites a friend to act out a scene. The inviter is user_a (role A, speaks first).
-- If the two already have an open roleplay of this scene (invited or active), returns that one.
create function public.invite_to_roleplay(p_scene_id bigint, p_friend_id uuid)
returns public.roleplays
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  result public.roleplays;
begin
  if me is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;
  if p_friend_id is null or p_friend_id = me or not public.are_friends(me, p_friend_id) then
    raise exception 'You can only invite friends.' using errcode = 'P0001';
  end if;
  if not exists (select 1 from public.scenes s where s.id = p_scene_id) then
    raise exception 'Scene not found.' using errcode = 'P0002';
  end if;

  -- Serialize invites from this user so the open-invite count can't be raced.
  perform pg_advisory_xact_lock(hashtextextended('roleplay-invite:' || me::text, 0));

  select * into result from public.roleplays r
    where r.scene_id = p_scene_id
      and r.status in ('invited', 'active')
      and least(r.user_a, r.user_b) = least(me, p_friend_id)
      and greatest(r.user_a, r.user_b) = greatest(me, p_friend_id)
    order by r.created_at desc
    limit 1;
  if found then
    return result;
  end if;

  -- Spam guard: at most 10 unanswered invites sent at a time.
  if (select count(*) from public.roleplays r where r.user_a = me and r.status = 'invited') >= 10 then
    raise exception 'Too many open invites.' using errcode = 'P0001', hint = 'too_many';
  end if;

  insert into public.roleplays (scene_id, user_a, user_b, status)
    values (p_scene_id, me, p_friend_id, 'invited')
    returning * into result;
  return result;
end;
$$;

-- The inviter withdraws an invite that hasn't been answered yet.
create function public.cancel_roleplay_invite(roleplay_id uuid)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  update public.roleplays r
    set status = 'declined'
    where r.id = cancel_roleplay_invite.roleplay_id
      and r.user_a = (select auth.uid())
      and r.status = 'invited';
  if not found then
    raise exception 'Invite not found.' using errcode = 'P0002';
  end if;
end;
$$;

-- =====================================================================
-- Removing a friend ends everything the two share, so a removed friend
-- can't keep sending audio.
-- =====================================================================

create function public.end_roleplays_after_unfriend()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if old.status <> 'accepted' then
    return old;
  end if;

  update public.roleplays r
    set status = 'declined'
    where r.status = 'invited'
      and least(r.user_a, r.user_b) = least(old.requester_id, old.addressee_id)
      and greatest(r.user_a, r.user_b) = greatest(old.requester_id, old.addressee_id);

  update public.roleplays r
    set status = 'finished', finished_at = now(), current_turn_user = null
    where r.status = 'active'
      and least(r.user_a, r.user_b) = least(old.requester_id, old.addressee_id)
      and greatest(r.user_a, r.user_b) = greatest(old.requester_id, old.addressee_id);

  return old;
end;
$$;

create trigger friendships_end_roleplays
  after delete on public.friendships
  for each row execute function public.end_roleplays_after_unfriend();

-- =====================================================================
-- Inbox: one row per roleplay for the signed-in user (declined ones left out).
--   needs_me   it's my turn, or an invite is waiting for my answer (drives "Your turn" + the badge)
-- =====================================================================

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
  last_activity timestamptz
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
      greatest(r.created_at, r.finished_at, tc.last_at)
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

-- The tab-bar badge: roleplays waiting on me (my turn, or an invite to answer).
create function public.roleplay_needs_me_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.roleplays r
  where (r.status = 'active' and r.current_turn_user = (select auth.uid()))
     or (r.status = 'invited' and r.user_b = (select auth.uid()));
$$;

revoke execute on function public.invite_to_roleplay(bigint, uuid) from public, anon;
revoke execute on function public.cancel_roleplay_invite(uuid) from public, anon;
revoke execute on function public.end_roleplays_after_unfriend() from public, anon, authenticated;
revoke execute on function public.roleplay_inbox() from public, anon;
revoke execute on function public.roleplay_needs_me_count() from public, anon;

grant execute on function public.invite_to_roleplay(bigint, uuid) to authenticated;
grant execute on function public.cancel_roleplay_invite(uuid) to authenticated;
grant execute on function public.roleplay_inbox() to authenticated;
grant execute on function public.roleplay_needs_me_count() to authenticated;
