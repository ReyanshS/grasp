"use client";

import { useId, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { firstName } from "@/lib/friends";
import { lowerRole, type RoleplayDetail } from "@/lib/roleplay";

/** Collapsible scene brief at the top of the turn screen: your role, your brief, the goal. */
export function BriefCard({ detail, defaultOpen }: { detail: RoleplayDetail; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  const Chevron = open ? ChevronUp : ChevronDown;
  const isDebate = detail.scene.kind === "debate";

  return (
    <section aria-label="Scene brief" className="rounded-md border border-hairline bg-canvas">
      <h1 className="px-base pt-base text-display-lg text-ink">{detail.scene.title}</h1>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-touch-min w-full items-center gap-md px-base py-md text-left"
      >
        <div className="min-w-0 flex-1">
          <p className="text-micro-label uppercase text-muted">{isDebate ? "Your side" : "Your role"}</p>
          <p className="mt-xxs truncate text-title-md text-ink">{detail.myRole}</p>
        </div>
        <Chevron aria-hidden size={22} strokeWidth={1.75} className="shrink-0 text-muted" />
        <span className="sr-only">{open ? "Hide brief" : "Show brief"}</span>
      </button>
      {open && (
        <div id={bodyId} className="flex flex-col gap-md px-base pb-base">
          <p className="text-body-md text-body">{detail.myBrief}</p>
          <div>
            <p className="text-micro-label uppercase text-muted">Goal</p>
            <p className="mt-xxs text-body-md text-body">{detail.scene.goal}</p>
          </div>
          <p className="text-body-sm text-muted">
            {firstName(detail.partner.displayName)} is {isDebate ? "on " + detail.partnerRole : "the " + lowerRole(detail.partnerRole)}.{" "}
            {detail.iAmA ? "You speak first." : `${firstName(detail.partner.displayName)} speaks first.`}
          </p>
          {detail.aiJudge && (
            <p className="text-body-sm text-muted">
              {isDebate
                ? "AI judge is on: you'll get scores, a winner and grammar tips at the end."
                : "AI feedback is on: you'll get feedback and grammar tips at the end."}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
