-- Friends: add by exact username, friend requests, and "spoke today" for the Home friends row.
--
-- recordings and roleplay_turns stay owner/participant-only. friend_overview answers only a yes/no
-- per accepted friend (did they speak on this date?), never any rows or audio.
--
-- A declined request is never shown to the sender: it just stops appearing in their "Sent" list,
-- and sending again reports "already sent", so nobody is told they were declined and nobody can spam.

-- The normalized form of a typed username ("@Ana_K " -> "ana_k"), matching lib/validation.ts.
create function public.normalize_username(p_username text)
returns text
language sql
immutable
set search_path = ''
as $$
  select lower(regexp_replace(btrim(coalesce(p_username, '')), '^@', ''));
$$;

-- How the signed-in user relates to another user:
--   'self' | 'friends' | 'sent' (pending from me, or they declined me) | 'received' (pending to me) | 'none'
create function public.friend_relation(p_other uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  f public.friendships%rowtype;
begin
  if me is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;
  if p_other = me then
    return 'self';
  end if;

  select * into f from public.friendships
    where least(requester_id, addressee_id) = least(me, p_other)
      and greatest(requester_id, addressee_id) = greatest(me, p_other);

  if not found then
    return 'none';
  elsif f.status = 'accepted' then
    return 'friends';
  elsif f.requester_id = me then
    return 'sent'; -- pending, or declined by them (shown the same way on purpose)
  elsif f.status = 'pending' then
    return 'received';
  else
    return 'none'; -- I declined them earlier; I may still add them myself
  end if;
end;
$$;

-- Preview of one exact username before sending a request. No prefix search. Empty if not found.
create function public.lookup_username(p_username text)
returns table (username text, display_name text, relation text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  target public.profiles%rowtype;
begin
  if (select auth.uid()) is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;

  select * into target from public.profiles p where p.username = public.normalize_username(p_username);
  if not found then
    return;
  end if;

  return query select target.username, target.display_name, public.friend_relation(target.id);
end;
$$;

-- Sends a friend request by exact username. Returns one of:
--   'sent' | 'accepted' (they had already asked you) | 'already_sent' | 'already_friends'
--   | 'not_found' | 'self' | 'too_many'
create function public.send_friend_request(p_username text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  target uuid;
  f public.friendships%rowtype;
  inserted integer;
begin
  if me is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;

  select p.id into target from public.profiles p where p.username = public.normalize_username(p_username);
  if target is null then
    return 'not_found';
  end if;
  if target = me then
    return 'self';
  end if;

  select * into f from public.friendships
    where least(requester_id, addressee_id) = least(me, target)
      and greatest(requester_id, addressee_id) = greatest(me, target)
    for update;

  if found then
    if f.status = 'accepted' then
      return 'already_friends';
    elsif f.requester_id = me then
      return 'already_sent'; -- pending, or they declined (never revealed)
    elsif f.status = 'pending' then
      update public.friendships set status = 'accepted' where id = f.id;
      return 'accepted';
    else
      -- I declined them before and now want to add them: replace the old row.
      delete from public.friendships where id = f.id;
    end if;
  end if;

  -- Spam guard: at most 20 unanswered requests at a time.
  if (select count(*) from public.friendships where requester_id = me and status = 'pending') >= 20 then
    return 'too_many';
  end if;

  insert into public.friendships (requester_id, addressee_id, status)
    values (me, target, 'pending')
    on conflict ((least(requester_id, addressee_id)), (greatest(requester_id, addressee_id))) do nothing;
  get diagnostics inserted = row_count;

  -- Lost a race with the other person's request at the same moment.
  if inserted = 0 then
    return 'already_sent';
  end if;
  return 'sent';
end;
$$;

-- Everything the Friends screen and the Home row need, for the signed-in user only.
--   kind 'friend'   accepted friends, with spoke_today for p_local_date
--   kind 'incoming' pending requests to me
--   kind 'outgoing' pending requests from me (declined ones are left out)
-- user_id / username / display_name are the other person.
create function public.friend_overview(p_local_date date)
returns table (
  kind text,
  friendship_id uuid,
  user_id uuid,
  username text,
  display_name text,
  spoke_today boolean,
  created_at timestamptz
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
  perform public.assert_plausible_local_date(p_local_date);

  return query
    with mine as (
      select
        f.id,
        f.status,
        f.created_at,
        f.requester_id = me as from_me,
        case when f.requester_id = me then f.addressee_id else f.requester_id end as other
      from public.friendships f
      where me in (f.requester_id, f.addressee_id)
    )
    select
      case
        when m.status = 'accepted' then 'friend'
        when m.from_me then 'outgoing'
        else 'incoming'
      end,
      m.id,
      m.other,
      p.username,
      p.display_name,
      m.status = 'accepted' and (
        exists (select 1 from public.recordings r where r.user_id = m.other and r.local_date = p_local_date)
        or exists (select 1 from public.roleplay_turns t where t.speaker_id = m.other and t.local_date = p_local_date)
      ),
      m.created_at
    from mine m
    join public.profiles p on p.id = m.other
    where m.status = 'accepted' or m.status = 'pending'
    order by m.created_at desc;
end;
$$;

revoke execute on function public.normalize_username(text) from public, anon;
revoke execute on function public.friend_relation(uuid) from public, anon;
revoke execute on function public.lookup_username(text) from public, anon;
revoke execute on function public.send_friend_request(text) from public, anon;
revoke execute on function public.friend_overview(date) from public, anon;

grant execute on function public.normalize_username(text) to authenticated;
grant execute on function public.friend_relation(uuid) to authenticated;
grant execute on function public.lookup_username(text) to authenticated;
grant execute on function public.send_friend_request(text) to authenticated;
grant execute on function public.friend_overview(date) to authenticated;
