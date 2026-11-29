import { Gavel, MessageSquareText, ShieldCheck } from "lucide-react";

/** "AI judge" on debates (scores + winner), "AI feedback" on regular scenes (feedback only). */
export function aiLabel(isDebate: boolean): string {
  return isDebate ? "AI judge" : "AI feedback";
}

/**
 * What the AI does, in plain words. Shown to the inviter when they turn it on, and to the friend
 * before they accept (accepting is their opt-in). Keep both screens on this one text.
 */
export function AiJudgeNote({ isDebate }: { isDebate: boolean | null }) {
  // null = the scene didn't load: say what's true either way, so consent is never based on wrong text.
  const what =
    isDebate === null
      ? "It turns them into text and writes short feedback for each of you (in a debate, it also scores each side and picks a winner). "
      : isDebate
        ? "It turns them into text, scores each side and picks a winner. "
        : "It turns them into text and writes short feedback for each of you. There are no scores. ";
  return (
    <div className="flex gap-md rounded-md bg-surface-soft p-base text-body-sm text-ink">
      <ShieldCheck aria-hidden size={24} strokeWidth={1.75} className="shrink-0" />
      <p>
        When it ends, both of your recordings are sent to Groq, an AI service. {what}The text isn&apos;t saved. You both
        see the {isDebate ? "scores and feedback" : "feedback"}. Only you see your grammar tips.
      </p>
    </div>
  );
}

/** The inviter's on/off choice. Same 40px pill as the sharing chips: selected = ink fill (never Ember). */
export function AiJudgeChip({ on, onToggle, isDebate }: { on: boolean; onToggle: () => void; isDebate: boolean }) {
  const Icon = isDebate ? Gavel : MessageSquareText;
  return (
    <button type="button" aria-pressed={on} onClick={onToggle} className="flex h-touch-min items-center">
      <span
        className={`flex h-[40px] items-center gap-sm rounded-full border px-base text-button-sm ${
          on ? "border-ink bg-ink text-on-ink" : "border-hairline bg-surface-soft text-ink active:bg-surface-strong"
        }`}
      >
        <Icon aria-hidden size={22} strokeWidth={1.75} />
        {aiLabel(isDebate)} {on ? "on" : "off"}
      </span>
    </button>
  );
}
