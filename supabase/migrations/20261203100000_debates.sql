-- Debates: a kind of roleplay scene where role A argues one side and role B the other, with an
-- optional AI judge. The debate itself reuses roleplays / roleplay_turns unchanged.
--
-- AI judge (consent): the inviter turns it on when inviting; the friend sees that on the invite
-- and accepting is their opt-in. ai_judge is set once by invite_to_roleplay and never changes
-- (students have no update grant on roleplays), so what the friend saw is what they agreed to.
--
-- Results are written only by the server (app/api/debate/[id]/judge/route.ts, secret key):
--   * debate_results: winner + rubric scores + an analysis of each side. Both participants read it.
--   * debate_feedback: grammar tips, one row per student. Only that student reads it.
-- Transcripts are never stored.

-- =====================================================================
-- Scenes: roleplay or debate
-- =====================================================================

create type public.scene_kind as enum ('roleplay', 'debate');

alter table public.scenes
  add column kind public.scene_kind not null default 'roleplay';

-- =====================================================================
-- Roleplays: AI judge switch
-- =====================================================================

alter table public.roleplays
  add column ai_judge boolean not null default false;

-- Same as before plus p_ai_judge (debates only). Dropped and recreated: the argument list changed.
drop function public.invite_to_roleplay(bigint, uuid);

create function public.invite_to_roleplay(p_scene_id bigint, p_friend_id uuid, p_ai_judge boolean default false)
returns public.roleplays
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  v_kind public.scene_kind;
  result public.roleplays;
begin
  if me is null then
    raise exception 'Not signed in.' using errcode = '42501';
  end if;
  if p_friend_id is null or p_friend_id = me or not public.are_friends(me, p_friend_id) then
    raise exception 'You can only invite friends.' using errcode = 'P0001';
  end if;
  select s.kind into v_kind from public.scenes s where s.id = p_scene_id;
  if not found then
    raise exception 'Scene not found.' using errcode = 'P0002';
  end if;
  if coalesce(p_ai_judge, false) and v_kind <> 'debate' then
    raise exception 'Only debates can have an AI judge.' using errcode = 'P0001';
  end if;

  -- Serialize invites from this user so the open-invite count can't be raced.
  perform pg_advisory_xact_lock(hashtextextended('roleplay-invite:' || me::text, 0));

  -- An open roleplay of this scene with this friend is returned as it is (its AI judge setting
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

revoke execute on function public.invite_to_roleplay(bigint, uuid, boolean) from public, anon;
grant execute on function public.invite_to_roleplay(bigint, uuid, boolean) to authenticated;

-- =====================================================================
-- Results (server-written)
-- =====================================================================

create type public.debate_result_status as enum ('pending', 'done', 'failed');
create type public.debate_winner as enum ('a', 'b', 'draw');

-- One row per judged debate. `pending` is the server's claim so a debate is judged once;
-- a `failed` row (or a `pending` row older than a few minutes) can be claimed again.
-- The winner is a side, not a user id, so profiles never leak through it.
create table public.debate_results (
  roleplay_id uuid primary key references public.roleplays (id) on delete cascade,
  status public.debate_result_status not null default 'pending',
  winner public.debate_winner,
  -- {"a": {"reasons": 1-5, "examples": 1-5, "rebuttal": 1-5, "clarity": 1-5}, "b": {...}}
  scores jsonb,
  analysis_a text,
  analysis_b text,
  -- Short, student-safe reason when status = 'failed' (e.g. 'no_internet', 'too_short').
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint debate_results_done_is_complete
    check (status <> 'done' or (winner is not null and scores is not null
      and analysis_a is not null and analysis_b is not null))
);

-- Grammar tips. Private: each student reads only their own row.
-- tips: [{"said": "...", "better": "...", "why": "...", "turn_index": 0}, ...] (0–3 items)
create table public.debate_feedback (
  roleplay_id uuid not null references public.roleplays (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  tips jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  primary key (roleplay_id, user_id),
  constraint debate_feedback_tips_array check (jsonb_typeof(tips) = 'array')
);
create index debate_feedback_user_idx on public.debate_feedback (user_id);

alter table public.debate_results enable row level security;
alter table public.debate_feedback enable row level security;

revoke all on public.debate_results, public.debate_feedback from anon, authenticated;
grant select on public.debate_results, public.debate_feedback to authenticated;

create policy "Participants read a debate result"
  on public.debate_results for select to authenticated
  using (public.is_roleplay_participant(roleplay_id::text));

create policy "Students read their own grammar tips"
  on public.debate_feedback for select to authenticated
  using (user_id = (select auth.uid()));

-- The partner's recap updates when judging finishes. Realtime applies the select policy above.
alter publication supabase_realtime add table public.debate_results;
