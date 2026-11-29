"use client";

import type { Topic } from "@/lib/roleplay";
import { topicIcon } from "@/components/roleplay/topicIcon";

type TopicChipsProps = {
  topics: readonly Topic[];
  value: number;
  onChange: (topicId: number) => void;
};

/** Horizontal row of topic pills. Selected = ink fill (never Ember). 40px chips, 44px hit area. */
export function TopicChips({ topics, value, onChange }: TopicChipsProps) {
  return (
    // The 16px insets sit on an inner row: end padding on a flex scroll container is dropped by Safari.
    <div role="radiogroup" aria-label="Topic" className="scrollbar-none overflow-x-auto">
      <div className="flex w-max gap-sm px-base">
      {topics.map((topic) => {
        const Icon = topicIcon(topic.icon);
        const selected = topic.id === value;
        return (
          <button
            key={topic.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(topic.id)}
            className="flex h-touch-min shrink-0 items-center"
          >
            <span
              className={`flex h-[40px] items-center gap-sm rounded-full border px-base text-button-sm ${
                selected ? "border-ink bg-ink text-on-ink" : "border-hairline bg-surface-soft text-ink active:bg-surface-strong"
              }`}
            >
              <Icon aria-hidden size={22} strokeWidth={1.75} />
              {topic.name}
            </span>
          </button>
        );
      })}
      </div>
    </div>
  );
}
