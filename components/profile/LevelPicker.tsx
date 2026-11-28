"use client";

import { CircleCheck } from "lucide-react";
import { ENGLISH_LEVELS, type EnglishLevel } from "@/lib/validation";

type LevelPickerProps = {
  value: EnglishLevel | null;
  onChange: (level: EnglishLevel) => void;
  /** Form field name for the selected level. */
  name?: string;
};

/** Three full-width rows (A2 / B1 / B2). Selected row: 2px ink border + CircleCheck. Never Ember. */
export function LevelPicker({ value, onChange, name = "level" }: LevelPickerProps) {
  return (
    <fieldset className="flex flex-col gap-md">
      <legend className="sr-only">English level</legend>
      {ENGLISH_LEVELS.map((level) => {
        const selected = value === level.value;
        return (
          <label
            key={level.value}
            className={`flex min-h-touch-min cursor-pointer items-start gap-md rounded-md border p-base active:bg-surface-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${
              selected ? "border-ink shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-hairline"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={level.value}
              checked={selected}
              onChange={() => onChange(level.value)}
              className="sr-only"
            />
            <span className="flex-1">
              <span className="block text-title-md text-ink">{level.value}</span>
              <span className="mt-xxs block text-body-sm text-body">{level.description}</span>
            </span>
            {selected && <CircleCheck aria-hidden size={24} strokeWidth={1.75} className="shrink-0 text-ink" />}
          </label>
        );
      })}
    </fieldset>
  );
}
