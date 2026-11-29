"use client";

import { useState } from "react";
import { EyeOff } from "lucide-react";
import { useGroups } from "@/hooks/useGroups";
import { setVisibility, type Visibility } from "@/lib/feed";
import { createClient } from "@/lib/supabase/client";
import { VisibilityPicker } from "@/components/record/VisibilityPicker";
import { ErrorBanner } from "@/components/ui/ErrorBanner";

type ShareSettingsProps = {
  recordingId: string;
  initial: Visibility;
  hidden: boolean;
  /** Called after the change is saved, with the new value and group names. */
  onSaved?: (value: Visibility, groupNames: string[]) => void;
};

/** Change who can hear one of my saved recordings. Each tap saves right away. */
export function ShareSettings({ recordingId, initial, hidden, onSaved }: ShareSettingsProps) {
  const { groups } = useGroups();
  const [value, setValue] = useState<Visibility>(initial);
  const [error, setError] = useState<string | null>(null);

  // Groups I've joined, plus any I left that this recording is still shared with (so I can unshare).
  const choices = (groups ?? []).filter((g) => g.isMember || value.groupIds.includes(g.id));

  async function change(next: Visibility) {
    if (!groups) return;
    const previous = value;
    setValue(next);
    setError(null);
    try {
      await setVisibility(createClient(), recordingId, next);
      // The database skips groups I'm no longer in, so report what it actually kept.
      const kept = groups.filter((g) => g.isMember && next.groupIds.includes(g.id));
      onSaved?.({ isPublic: next.isPublic, groupIds: kept.map((g) => g.id) }, kept.map((g) => g.name));
    } catch (e) {
      setValue(previous);
      setError(e instanceof Error ? e.message : "Could not change who can hear this.");
    }
  }

  return (
    <div className="flex flex-col gap-sm">
      {hidden && (
        <p className="flex items-start gap-sm text-body-sm text-muted">
          <EyeOff aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-ink" />
          Hidden after reports. Only you can hear it now.
        </p>
      )}
      {/* Until groups load, a group this is shared with would look unshared, so wait. */}
      <VisibilityPicker
        idBase={`share-${recordingId}`}
        value={value}
        onChange={(next) => void change(next)}
        groups={groups === null ? null : choices}
      />
      {error && <ErrorBanner>{error}</ErrorBanner>}
    </div>
  );
}
