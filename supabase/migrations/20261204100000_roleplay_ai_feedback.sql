-- AI feedback for regular roleplay scenes (not only debates).
--
-- Same opt-in as debates: the inviter turns it on, the friend sees it before accepting.
-- Regular scenes get feedback only: an analysis of each person + private grammar tips,
-- with no scores and no winner. The results reuse debate_results / debate_feedback:
--   * debate: winner + scores are set
--   * regular roleplay: winner + scores are null
-- The server (app/api/debate/[id]/judge/route.ts) decides which by the scene's kind.

-- Allow ai_judge on any scene. Same signature, so grants are kept.
create or replace function public.invite_to_roleplay(p_scene_id bigint, p_friend_id uuid, p_ai_judge boolean default false)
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

  -- An open roleplay of this scene with this friend is returned as it is (its AI setting
  -- never changes, because the friend may already be looking at it).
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

  insert into public.roleplays (scene_id, user_a, user_b, status, ai_judge)
    values (p_scene_id, me, p_friend_id, 'invited', coalesce(p_ai_judge, false))
    returning * into result;
  return result;
end;
$$;

-- A finished result always has both analyses. Winner and scores come together (debate)
-- or not at all (regular roleplay: feedback only).
alter table public.debate_results drop constraint debate_results_done_is_complete;
alter table public.debate_results add constraint debate_results_done_is_complete
  check (
    status <> 'done' or (
      analysis_a is not null and analysis_b is not null
      and (winner is null) = (scores is null)
    )
  );
