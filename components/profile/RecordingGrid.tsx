import Link from "next/link";
import { Mic, Play } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";

export type GridRecording = {
  id: string;
  local_date: string;
  duration_ms: number;
};

function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function formatDate(localDate: string): string {
  // local_date is a plain calendar date; format it without shifting time zones.
  const [y, m, d] = localDate.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1)),
  );
}

/** 3-column grid of past recordings. Playback (bottom sheet + player) comes with the recording feature. */
export function RecordingGrid({ recordings }: { recordings: readonly GridRecording[] }) {
  if (recordings.length === 0) {
    return (
      <EmptyState
        icon={Mic}
        title="No recordings yet"
        body="Answer today's prompt to make your first one."
        action={
          <Link
            href="/"
            className="inline-flex h-xxl w-full items-center justify-center rounded-sm bg-surface-strong px-lg text-button-md text-ink"
          >
            Go to today&apos;s prompt
          </Link>
        }
      />
    );
  }

  return (
    <ul className="grid grid-cols-3 gap-xs">
      {recordings.map((recording) => (
        <li
          key={recording.id}
          className="relative flex aspect-square items-center justify-center rounded-sm bg-surface-soft"
        >
          <span className="absolute top-sm left-sm text-caption-sm text-ink">{formatDate(recording.local_date)}</span>
          <Play aria-hidden size={22} strokeWidth={1.75} className="text-muted" />
          <span className="absolute bottom-sm left-sm text-caption-sm text-muted tabular-nums">
            {formatDuration(recording.duration_ms)}
          </span>
        </li>
      ))}
    </ul>
  );
}
