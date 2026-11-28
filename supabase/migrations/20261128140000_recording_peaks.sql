-- Waveform thumbnails: bar heights (0-100) measured on the phone while recording.
-- Null for clips saved before this, which show a plain play glyph instead.
alter table public.recordings
  add column peaks smallint[],
  add constraint recordings_peaks_shape check (
    peaks is null
    or (cardinality(peaks) between 1 and 64 and 0 <= all (peaks) and 100 >= all (peaks))
  );

-- Same for roleplay turns, so turn bubbles can use it later.
alter table public.roleplay_turns
  add column peaks smallint[],
  add constraint roleplay_turns_peaks_shape check (
    peaks is null
    or (cardinality(peaks) between 1 and 64 and 0 <= all (peaks) and 100 >= all (peaks))
  );
