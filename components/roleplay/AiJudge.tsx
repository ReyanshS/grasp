import { Gavel, ShieldCheck } from "lucide-react";

/**
 * What the AI judge does, in plain words. Shown to the inviter when they turn it on, and to the
 * friend before they accept (accepting is their opt-in). Keep both screens on this one text.
 */
export function AiJudgeNote() {
  return (
    <div className="flex gap-md rounded-md bg-surface-soft p-base text-body-sm text-ink">
      <ShieldCheck aria-hidden size={24} strokeWidth={1.75} className="shrink-0" />
      <p>
        When the debate ends, both of your recordings are sent to Groq, an AI service. It turns them into text, scores
        each side and picks a winner. The text isn&apos;t saved. You both see the scores. Only you see your grammar
        tips.
      </p>
    </div>
  );
}

/** The inviter's on/off choice. Same 40px pill as the sharing chips: selected = ink fill (never Ember). */
export function AiJudgeChip({ on, onToggle }: { on: boolean; onToggle: () => void }) {
  return (
    <button type="button" aria-pressed={on} onClick={onToggle} className="flex h-touch-min items-center">
      <span
        className={`flex h-[40px] items-center gap-sm rounded-full border px-base text-button-sm ${
          on ? "border-ink bg-ink text-on-ink" : "border-hairline bg-surface-soft text-ink active:bg-surface-strong"
        }`}
      >
        <Gavel aria-hidden size={22} strokeWidth={1.75} />
        AI judge {on ? "on" : "off"}
      </span>
    </button>
  );
}
