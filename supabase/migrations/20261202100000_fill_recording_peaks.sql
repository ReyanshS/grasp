-- Waveforms for recordings saved before waveforms existed (peaks is null).
-- The owner's phone decodes the audio, measures the bars and saves them here once.
-- Only fills a missing waveform on the caller's own recording; never overwrites one.

create function public.fill_recording_peaks(p_id uuid, p_peaks smallint[])
returns boolean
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

  -- The table's recordings_peaks_shape check validates the values (1-64 bars, 0-100).
  update public.recordings
    set peaks = p_peaks
    where id = p_id
      and user_id = me
      and peaks is null;

  return found;
end;
$$;

revoke execute on function public.fill_recording_peaks(uuid, smallint[]) from public, anon;
grant execute on function public.fill_recording_peaks(uuid, smallint[]) to authenticated;
