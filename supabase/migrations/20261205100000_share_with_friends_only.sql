-- "Everyone" becomes "Friends": a recording shared that way (recordings.is_public) can be heard
-- only by the owner's accepted friends, not by every signed-in user.
-- Group sharing is unchanged: members of a group the recording is shared with can still hear it.
--
-- can_hear() is the single rule behind the feed RPC (Home feed, group feeds, profiles), the
-- profile post count and the Storage policy for audio files, so changing it covers all of them.
-- Existing is_public posts become friends-only immediately (only ever more private).
-- Removing a friend or blocking someone cuts access off at once (are_friends is checked live).

create or replace function public.can_hear(p_recording_id uuid, p_viewer uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_viewer is not null and exists (
    select 1 from public.recordings r
    where r.id = p_recording_id
      and (
        r.user_id = p_viewer
        or (
          r.hidden_at is null
          and not public.is_blocked_between(r.user_id, p_viewer)
          and not exists (
            select 1 from public.reports x where x.recording_id = r.id and x.reporter_id = p_viewer
          )
          and (
            (r.is_public and public.are_friends(r.user_id, p_viewer))
            or exists (
              select 1 from public.recording_groups rg
              join public.group_members gm on gm.group_id = rg.group_id and gm.user_id = p_viewer
              where rg.recording_id = r.id
            )
          )
        )
      )
  );
$$;

comment on column public.recordings.is_public is
  'Shared with the owner''s friends (shown as "Friends" in the app). Not visible to non-friends.';
