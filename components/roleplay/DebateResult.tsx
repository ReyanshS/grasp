"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Gavel, MessageSquareText, Pause, Play } from "lucide-react";
import { getPlayback, getServerPlayback, subscribePlayback, togglePlayback } from "@/lib/audio-manager";
import {
  RUBRIC,
  TOTAL_MAX,
  fetchDebateResult,
  fetchMyTips,
  requestJudging,
  sideTotal,
  type DebateResult as Result,
  type DebateSide,
  type GrammarTip,
  type JudgeError,
} from "@/lib/debate";
import { firstName } from "@/lib/friends";
import type { RoleplayDetail } from "@/lib/roleplay";
import { createClient } from "@/lib/supabase/client";
import { aiLabel } from "@/components/roleplay/AiJudge";
import { Button } from "@/components/ui/Button";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Skeleton } from "@/components/ui/Skeleton";

type View =
  | { kind: "loading" }
  | { kind: "judging" }
  | { kind: "error"; error: JudgeError | "load" }
  | { kind: "done"; result: Extract<Result, { status: "done" }> };

/** `label` is "AI judge" (debates) or "AI feedback" (regular scenes). */
function errorText(error: JudgeError | "load", label: string): string {
  switch (error) {
    case "too_short":
      return "There isn't enough to give feedback on. Both of you need to speak at least once.";
    case "ai_unavailable":
      return `The ${label} needs internet and couldn't be reached. Try again when you're online.`;
    case "not_configured":
      return `The ${label} isn't set up on this server yet.`;
    case "failed":
      return "Something went wrong. Try again.";
    case "load":
      return `We couldn't load the ${label}. Check your connection.`;
  }
}

/** Errors that a retry can fix. */
const RETRYABLE = new Set<JudgeError | "load">(["ai_unavailable", "failed", "load"]);

/**
 * AI result on a finished roleplay the two students opted in to. Debates: winner, rubric scores and
 * an analysis of each side. Regular scenes: the analysis only (no scores, no winner). Both students
 * see that part; each sees only their own grammar tips (RLS).
 * Starts the AI if nobody has yet. Realtime updates the partner's screen when it finishes.
 */
export function DebateResult({ detail }: { detail: RoleplayDetail }) {
  const isDebate = detail.scene.kind === "debate";
  const label = aiLabel(isDebate);
  const [view, setView] = useState<View>({ kind: "loading" });
  const [tips, setTips] = useState<GrammarTip[] | null>(null);
  const started = useRef(false);

  const load = useCallback(async () => {
    const supabase = createClient();
    const read = () => fetchDebateResult(supabase, detail.id);
    let result: Result | null;
    try {
      result = await read();
      if (result === null) {
        // Nobody has started judging: start it (once per screen; the server judges once overall).
        // Realtime brings the result if this screen isn't the one that finishes it.
        if (started.current) return setView({ kind: "judging" });
        started.current = true;
        setView({ kind: "judging" });
        const response = await requestJudging(detail.id);
        if (!response.ok) return setView({ kind: "error", error: response.error });
        if (response.status === "pending") return;
        result = await read();
        if (result === null) return;
      }
    } catch {
      setView((v) => (v.kind === "done" ? v : { kind: "error", error: "load" }));
      return;
    }

    if (result.status === "pending") {
      return setView(result.stale ? { kind: "error", error: "failed" } : { kind: "judging" });
    }
    if (result.status === "failed") return setView({ kind: "error", error: result.error });

    setView({ kind: "done", result });
    try {
      setTips(await fetchMyTips(supabase, detail.id, detail.me.id));
    } catch {
      setTips([]);
    }
  }, [detail.id, detail.me.id]);

  async function retry() {
    setView({ kind: "judging" });
    const response = await requestJudging(detail.id);
    if (!response.ok) return setView({ kind: "error", error: response.error });
    void load();
  }

  // First load, then follow the result live (the partner may be the one who started judging).
  useEffect(() => {
    // Deferred so setState never runs synchronously inside the effect.
    const first = setTimeout(() => void load(), 0);
    const supabase = createClient();
    const channel = supabase
      .channel(`debate:${detail.id}:${crypto.randomUUID()}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "debate_results", filter: `roleplay_id=eq.${detail.id}` },
        () => void load(),
      )
      .subscribe();
    const onVisible = () => document.visibilityState === "visible" && void load();
    const onOnline = () => void load();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("online", onOnline);
    return () => {
      clearTimeout(first);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onOnline);
      void supabase.removeChannel(channel);
    };
  }, [detail.id, load]);

  return (
    <section aria-labelledby="judge-heading" className="flex flex-col gap-md">
      <h2 id="judge-heading" className="flex items-center gap-sm text-micro-label uppercase text-muted">
        {isDebate ? (
          <Gavel aria-hidden size={22} strokeWidth={1.75} />
        ) : (
          <MessageSquareText aria-hidden size={22} strokeWidth={1.75} />
        )}
        {label}
      </h2>

      {view.kind === "loading" ? (
        <div aria-busy="true" aria-label="Loading the result" className="flex flex-col gap-sm">
          <Skeleton className="h-lg w-[180px]" />
          <Skeleton className="h-[120px] w-full rounded-md" />
        </div>
      ) : view.kind === "judging" ? (
        <div role="status" aria-busy="true" className="flex flex-col gap-sm rounded-md bg-surface-soft p-base">
          <p className="text-title-md text-ink">{isDebate ? "Judging your debate…" : "Writing your feedback…"}</p>
          <p className="text-body-sm text-muted">This can take up to a minute. You can leave and come back.</p>
          <Skeleton className="mt-xs h-base w-full" />
          <Skeleton className="h-base w-3/4" />
        </div>
      ) : view.kind === "error" ? (
        <ErrorBanner
          action={
            RETRYABLE.has(view.error) ? (
              <Button variant="tertiary" className="-ml-sm" onClick={() => void (view.error === "load" ? load() : retry())}>
                Try again
              </Button>
            ) : undefined
          }
        >
          {errorText(view.error, label)}
        </ErrorBanner>
      ) : (
        <Verdict detail={detail} result={view.result} tips={tips} />
      )}
    </section>
  );
}

function Verdict({
  detail,
  result,
  tips,
}: {
  detail: RoleplayDetail;
  result: Extract<Result, { status: "done" }>;
  tips: GrammarTip[] | null;
}) {
  const mySide: DebateSide = detail.iAmA ? "a" : "b";
  const partnerSide: DebateSide = detail.iAmA ? "b" : "a";
  const partner = firstName(detail.partner.displayName);

  return (
    <div className="flex flex-col gap-lg">
      {/* Debates only. Regular scenes are practice: feedback with no scores or winner. */}
      {result.verdict && <Scoreboard detail={detail} verdict={result.verdict} />}

      <div className="flex flex-col gap-md">
        <Analysis title={`You · ${detail.myRole}`} text={mySide === "a" ? result.analysisA : result.analysisB} />
        <Analysis
          title={`${partner} · ${detail.partnerRole}`}
          text={partnerSide === "a" ? result.analysisA : result.analysisB}
        />
      </div>

      <Tips detail={detail} tips={tips} />
    </div>
  );
}

type VerdictData = NonNullable<Extract<Result, { status: "done" }>["verdict"]>;

/** Debate winner headline + rubric table. */
function Scoreboard({ detail, verdict }: { detail: RoleplayDetail; verdict: VerdictData }) {
  const mySide: DebateSide = detail.iAmA ? "a" : "b";
  const partnerSide: DebateSide = detail.iAmA ? "b" : "a";
  const partner = firstName(detail.partner.displayName);
  const myTotal = sideTotal(verdict.scores[mySide]);
  const partnerTotal = sideTotal(verdict.scores[partnerSide]);

  const headline =
    verdict.winner === "draw" ? "It's a draw" : verdict.winner === mySide ? "You won" : `${partner} won this time`;
  const winnerRole = verdict.winner === "draw" ? null : verdict.winner === "a" ? detail.scene.roleA : detail.scene.roleB;

  return (
    <>
      <div>
        <p className="text-display-lg text-ink">{headline}</p>
        <p className="mt-xxs text-body-sm text-muted">
          {winnerRole ? `${winnerRole} scored higher on the rubric. ` : "You both scored the same on the rubric. "}
          You {myTotal}/{TOTAL_MAX} · {partner} {partnerTotal}/{TOTAL_MAX}
        </p>
      </div>

      <table className="w-full border-collapse text-left">
        <caption className="sr-only">Scores out of 5 for each part of the rubric</caption>
        <thead>
          <tr className="border-b border-hairline">
            <th scope="col" className="py-sm text-micro-label uppercase text-muted">
              Rubric
            </th>
            <th scope="col" className="w-[64px] py-sm text-right text-micro-label uppercase text-muted">
              You
            </th>
            <th scope="col" className="w-[72px] truncate py-sm text-right text-micro-label uppercase text-muted">
              {partner}
            </th>
          </tr>
        </thead>
        <tbody>
          {RUBRIC.map(({ key, label, help }) => (
            <tr key={key} className="border-b border-hairline-soft">
              <th scope="row" className="py-sm pr-sm font-normal">
                <span className="block text-title-sm text-ink">{label}</span>
                <span className="block text-caption-sm text-muted">{help}</span>
              </th>
              <td className="py-sm text-right text-title-md text-ink">{verdict.scores[mySide][key]}</td>
              <td className="py-sm text-right text-title-md text-ink">{verdict.scores[partnerSide][key]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function Analysis({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-md border border-hairline p-base">
      <p className="text-title-md text-ink">{title}</p>
      <p className="mt-xs text-body-md text-body">{text}</p>
    </div>
  );
}

function Tips({ detail, tips }: { detail: RoleplayDetail; tips: GrammarTip[] | null }) {
  const playback = useSyncExternalStore(subscribePlayback, getPlayback, getServerPlayback);

  return (
    <section aria-labelledby="tips-heading" className="flex flex-col gap-sm">
      <div>
        <h3 id="tips-heading" className="text-title-md text-ink">
          Your grammar tips
        </h3>
        <p className="mt-xxs text-caption-sm text-muted">
          Only you can see these. Tips come from an AI listening to your turns. It can miss mistakes or mishear words.
        </p>
      </div>

      {tips === null ? (
        <Skeleton className="h-[96px] w-full rounded-md" />
      ) : tips.length === 0 ? (
        <p className="rounded-md bg-surface-soft p-base text-body-sm text-ink">
          No grammar tips this time. The AI didn&apos;t hear any clear mistakes.
        </p>
      ) : (
        <ol className="flex flex-col gap-sm">
          {tips.map((tip) => {
            const turn = detail.turns.find((t) => t.turnIndex === tip.turnIndex);
            const playing = turn !== undefined && playback.ownerId === turn.id && playback.playing;
            return (
              <li key={`${tip.turnIndex}:${tip.said}`} className="flex flex-col gap-xs rounded-md border border-hairline p-base">
                <p className="text-caption-sm text-muted">You said</p>
                <p className="text-body-md text-ink">&ldquo;{tip.said}&rdquo;</p>
                <p className="mt-xs text-caption-sm text-muted">Try</p>
                <p className="text-title-sm text-ink">&ldquo;{tip.better}&rdquo;</p>
                <p className="mt-xs text-body-sm text-body">{tip.why}</p>
                {turn?.src && (
                  <div className="-ml-sm mt-xs">
                    <Button variant="tertiary" onClick={() => turn.src && togglePlayback(turn.id, turn.src)}>
                      {playing ? (
                        <Pause aria-hidden size={22} strokeWidth={1.75} />
                      ) : (
                        <Play aria-hidden size={22} strokeWidth={1.75} />
                      )}
                      {playing ? "Pause" : `Hear turn ${tip.turnIndex + 1}`}
                    </Button>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
