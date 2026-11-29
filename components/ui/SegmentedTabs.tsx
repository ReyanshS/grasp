"use client";

import { useRef, type KeyboardEvent } from "react";

export type Segment<T extends string> = { value: T; label: string; count?: number };

type SegmentedTabsProps<T extends string> = {
  segments: readonly Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Prefix for tab/panel ids. The panel must use id `${idBase}-panel-${value}`. */
  idBase: string;
  label: string;
};

/**
 * Equal-width text tabs on a hairline baseline. Active: ink with a 2px ink underline.
 * Counts sit after the label in muted ("Requests 2").
 */
export function SegmentedTabs<T extends string>({ segments, value, onChange, idBase, label }: SegmentedTabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const index = segments.findIndex((segment) => segment.value === value);
    const next = (index + (event.key === "ArrowRight" ? 1 : -1) + segments.length) % segments.length;
    const segment = segments[next];
    if (!segment) return;
    onChange(segment.value);
    refs.current[next]?.focus();
  }

  return (
    <div role="tablist" aria-label={label} onKeyDown={onKeyDown} className="flex border-b border-hairline">
      {segments.map((segment, i) => {
        const active = segment.value === value;
        return (
          <button
            key={segment.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`${idBase}-tab-${segment.value}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`${idBase}-panel-${segment.value}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(segment.value)}
            className={`-mb-px flex h-touch-min flex-1 items-center justify-center gap-xs border-b-2 text-title-sm ${
              active ? "border-ink text-ink" : "border-transparent text-muted"
            }`}
          >
            {segment.label}
            {segment.count ? <span className="text-muted tabular-nums">{segment.count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
